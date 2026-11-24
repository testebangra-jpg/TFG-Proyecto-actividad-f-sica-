import request from 'supertest';

import { createTestApp, type TestApp, TODAY } from '../helpers';

let t: TestApp;

beforeAll(async () => {
  t = await createTestApp();
});
afterAll(() => t.app.close());

describe('RBAC', () => {
  it('sin token → 401', async () => expect((await request(t.server).get('/api/actividades')).status).toBe(401));

  it('token manipulado → 401', async () => {
    const r = await request(t.server).get('/api/actividades').set('Authorization', 'Bearer abc.def');
    expect(r.status).toBe(401);
  });

  it('profesorado no puede crear centros', async () => {
    const r = await request(t.server)
      .post('/api/centros')
      .set(await t.as('marta@arafit.test'))
      .send({ codigoCentro: 'X', nombre: 'X' });
    expect(r.status).toBe(403);
  });

  it('administración técnica no ve datos de escolares', async () => {
    expect(
      (
        await request(t.server)
          .get('/api/escolares')
          .set(await t.as('admin@arafit.test'))
      ).status,
    ).toBe(403);
  });

  it('login desconocido → 401 y /salud es público', async () => {
    expect((await request(t.server).post('/api/auth/login').send({ correo: 'nadie@x.test' })).status).toBe(401);
    expect((await request(t.server).get('/api/salud')).body.ok).toBe(true);
  });
});

describe('captura y sincronización (RF-04)', () => {
  let h: { Authorization: string };
  let bs: {
    grupos: { IdGr: number; Etiqueta: string }[];
    actividades: { IdA: number; Clave: string }[];
    escolares: { idI: number; idGr: number }[];
  };

  beforeAll(async () => {
    h = await t.as('marta@arafit.test');
    bs = (await request(t.server).get('/api/bootstrap').set(h)).body;
  });
  const grupoB = () => bs.grupos.find((g) => g.Etiqueta === 'B') as { IdGr: number };
  const salto = () => bs.actividades.find((a) => a.Clave === 'salto') as { IdA: number };
  const escolarB = () => bs.escolares.find((x) => x.idGr === grupoB().IdGr) as { idI: number };

  it('guarda, avisa fuera de rango sin borrar, y es idempotente', async () => {
    const item = { idCliente: 'c-1', idI: escolarB().idI, idA: salto().IdA, lectura: 5, fechaLectura: TODAY };
    const r1 = await request(t.server)
      .post('/api/registros/sync')
      .set(h)
      .send({ registros: [item] });
    expect(r1.body.resultados[0]).toMatchObject({ estado: 'creado', fueraDeRango: true });
    const r2 = await request(t.server)
      .post('/api/registros/sync')
      .set(h)
      .send({ registros: [item] });
    expect(r2.body.resultados[0].estado).toBe('duplicado');
  });

  it('conflicto: se conservan ambos intentos', async () => {
    const r = await request(t.server)
      .post('/api/registros/sync')
      .set(await t.as('jorge@arafit.test'))
      .send({ registros: [{ idCliente: 'c-2', idI: escolarB().idI, idA: salto().IdA, lectura: 150, fechaLectura: TODAY }] });
    expect(r.body.resultados[0].estado).toBe('conflicto');
  });
});

describe('escolares (RF-02)', () => {
  it('detecta duplicados por NIF y valida datos', async () => {
    const h = await t.as('direccion1@arafit.test');
    const grupo = (await request(t.server).get('/api/grupos').set(h)).body[0];
    const existente = (await request(t.server).get('/api/escolares').set(h)).body.find((e: { nif: string | null }) => e.nif);
    const base = { nombre: 'Nuevo', apellido1: 'Test', fechaNac: '2014-02-01', sexo: 'F', idGr: grupo.IdGr };
    const post = (body: object) => request(t.server).post('/api/escolares').set(h).send(body);

    const dup = await post({ ...base, nif: existente.nif });
    expect(dup.status).toBe(409);
    expect(dup.body).toHaveProperty('duplicadoDe');

    const bad = await post({ ...base, nif: 'mal' });
    expect(bad.status).toBe(400);
    expect(bad.body.errores).toHaveProperty('nif');

    expect((await post({ ...base, fechaNac: '2999-01-01' })).status).toBe(400);
  });
});

describe('informes y exportación', () => {
  it('la familia solo ve su escolar y obtiene PDF', async () => {
    const h = await t.as('familia@arafit.test');
    const hijos = (await request(t.server).get('/api/familia/escolares').set(h)).body;
    expect(hijos).toHaveLength(1);
    expect((await request(t.server).get(`/api/escolares/${hijos[0].idI}/informe`).set(h)).status).toBe(200);
    expect(
      (
        await request(t.server)
          .get(`/api/escolares/${hijos[0].idI + 1}/informe`)
          .set(h)
      ).status,
    ).toBe(403);
    const pdf = await request(t.server).get(`/api/escolares/${hijos[0].idI}/informe.pdf`).set(h);
    expect(pdf.headers['content-type']).toBe('application/pdf');
  });

  it('exportación sin NIF ni nombre', async () => {
    const r = await request(t.server)
      .get('/api/export?formato=json')
      .set(await t.as('investigacion@arafit.test'));
    expect(r.status).toBe(200);
    expect(Object.keys(r.body[0])).not.toEqual(expect.arrayContaining(['nif']));
    expect(r.body[0]).not.toHaveProperty('nombre');
  });
});

describe('auditoría inalterable', () => {
  it('rechaza borrados', () => {
    expect(() => t.db.datos.exec('DELETE FROM EventoAuditoria')).toThrow(/inalterable/);
  });
});
