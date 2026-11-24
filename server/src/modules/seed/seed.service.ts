import { Injectable } from '@nestjs/common';

import { now, today } from '@/common/utils/dates';
import { CalculationService } from '../calculation/calculation.service';
import { DatabaseService } from '../database/database.service';
import { Actividad } from '../database/types';
import { IdentityService } from '../identity/identity.service';
import { ACTIVITIES, BASE_LMS, FAMILY_DEMO_CODE, FIRST_NAMES_F, FIRST_NAMES_M, LAST_NAMES, SEX_FACTOR, syntheticNif } from './seed.data';

type RefRow = { L: number; M: number; S: number; Edad: number };

/**
 * Datos 100 % SINTÉTICOS. La tabla de referencia es de demostración, no científica:
 * se sustituirá por la publicada (Ortega et al., 2023) cuando el equipo investigador la facilite.
 */
@Injectable()
export class SeedService {
  private seed = 42;

  constructor(
    private readonly db: DatabaseService,
    private readonly identity: IdentityService,
    private readonly calculation: CalculationService,
  ) {}

  // Generador pseudoaleatorio con semilla para que la demo sea reproducible.
  private rnd = () => {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  };
  private gauss = () => Math.sqrt(-2 * Math.log(this.rnd() || 1e-9)) * Math.cos(2 * Math.PI * this.rnd());
  private pick = <T>(list: T[]): T => list[Math.floor(this.rnd() * list.length)];

  isEmpty(): boolean {
    return !this.db.get('SELECT 1 FROM Usuario LIMIT 1');
  }

  seedIfEmpty() {
    return this.isEmpty() ? this.run() : null;
  }

  private loadReference(timestamp: string): number {
    this.db.datos.exec('DELETE FROM ReferenciaValor; DELETE FROM Resultado; DELETE FROM ReferenciaVersion;');
    const idRef = Number(
      this.db.run(
        'INSERT INTO ReferenciaVersion (Nombre, Fuente, Version, FechaCarga, Activa) VALUES (?,?,?,?,1)',
        'Referencia sintética de demostración',
        'Datos sintéticos (no científicos)',
        '0.1-demo',
        timestamp,
      ).lastInsertRowid,
    );
    const insert = this.db.datos.prepare('INSERT INTO ReferenciaValor (IdRef, IdA, Sexo, Edad, L, M, S) VALUES (?,?,?,?,?,?,?)');
    for (const a of this.db.all<{ IdA: number; Clave: string }>('SELECT IdA, Clave FROM Actividad')) {
      for (const sexo of ['M', 'F'] as const) {
        for (let edad = 6; edad <= 16; edad++) {
          const p = BASE_LMS[a.Clave](edad - 6);
          const factor = SEX_FACTOR[sexo][a.Clave] ?? 1;
          insert.run(idRef, a.IdA, sexo, edad, p.L, +(p.M * factor).toFixed(3), p.S);
        }
      }
    }
    return idRef;
  }

  /** Borra y recarga todos los datos de demostración. Devuelve un resumen. */
  run() {
    this.seed = 42;
    const { datos, identidad } = this.db;
    const hoy = today();
    const hace6m = new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10);

    this.db.dropAuditTriggers();
    datos.exec(`DELETE FROM EventoAuditoria; DELETE FROM VinculoFamilia; DELETE FROM Resultado; DELETE FROM Registro;
      DELETE FROM Individuo; DELETE FROM Grupo; DELETE FROM Usuario; DELETE FROM PersAutorizado; DELETE FROM Centro;
      DELETE FROM ReferenciaValor; DELETE FROM ReferenciaVersion; DELETE FROM Actividad;`);
    identidad.exec('DELETE FROM Persona;');
    this.calculation.clearCache();
    const t = now();

    const insAct = datos.prepare(
      `INSERT INTO Actividad (Clave, Nombre, Unidad, ValorMin, ValorMax, AlertaMin, AlertaMax, Derivada, MejorSiMayor, Nivel, FechaAlta)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    );
    for (const a of ACTIVITIES) insAct.run(...a, t);
    const refId = this.loadReference(t);

    const insC = datos.prepare(
      'INSERT INTO Centro (CodigoCentro, Nombre, Descripcion, Localidad, Provincia, FechaAlta) VALUES (?,?,?,?,?,?)',
    );
    const c1 = Number(
      insC.run('50000001', 'CEIP Río Ebro (demo)', 'Centro sintético de demostración', 'Zaragoza', 'Zaragoza', t).lastInsertRowid,
    );
    const c2 = Number(
      insC.run('22000002', 'IES Pirineos (demo)', 'Centro sintético de demostración', 'Huesca', 'Huesca', t).lastInsertRowid,
    );

    const insPA = datos.prepare('INSERT INTO PersAutorizado (IdC, NIF, Nombre, Apellido1, Apellido2, FechaAlta) VALUES (?,?,?,?,?,?)');
    const teacher = (c: number, nif: string, n: string, a1: string, a2: string) => Number(insPA.run(c, nif, n, a1, a2, t).lastInsertRowid);
    const pa1 = teacher(c1, '12345678Z', 'Marta', 'Lacasa', 'Gil');
    const pa2 = teacher(c1, '23456789D', 'Jorge', 'Blasco', 'Ruiz');
    const pa3 = teacher(c2, '34567890V', 'Elena', 'Ibáñez', 'Serrano');

    const insU = datos.prepare('INSERT INTO Usuario (IdC, IdPA, IdExterno, Perfil, Correo, Nombre, FechaAlta) VALUES (?,?,?,?,?,?,?)');
    const user = (c: number | null, p: number | null, perfil: string, correo: string, nombre: string) =>
      Number(insU.run(c, p, `demo|${correo}`, perfil, correo, nombre, t).lastInsertRowid);
    user(null, null, 'admin', 'admin@arafit.test', 'Administración técnica');
    user(null, null, 'investigacion', 'investigacion@arafit.test', 'Equipo EXER-GENUD');
    user(null, null, 'admin_educativa', 'educativa@arafit.test', 'Administración educativa');
    user(c1, null, 'direccion', 'direccion1@arafit.test', 'Dirección CEIP Río Ebro');
    user(c2, null, 'direccion', 'direccion2@arafit.test', 'Dirección IES Pirineos');
    user(c1, pa1, 'profesorado', 'marta@arafit.test', 'Marta Lacasa (EF)');
    user(c1, pa2, 'profesorado', 'jorge@arafit.test', 'Jorge Blasco (EF)');
    user(c2, pa3, 'profesorado', 'elena@arafit.test', 'Elena Ibáñez (EF)');
    const family = user(c1, null, 'familia', 'familia@arafit.test', 'Familia de Lucía');

    const insG = datos.prepare('INSERT INTO Grupo (IdC, CursoEscolar, Curso, Etiqueta) VALUES (?,?,?,?)');
    const schoolYear = '2026-2027';
    // [centro, curso, etiqueta, edad aprox., medido, autor]
    const groups: [number, string, string, number, boolean, number][] = [
      [c1, '4.º Primaria', 'A', 9.5, true, pa1],
      [c1, '1.º ESO', 'A', 12.5, true, pa1],
      [c1, '1.º ESO', 'B', 12.5, false, pa1],
      [c2, '6.º Primaria', 'B', 11.5, true, pa3],
    ];

    const acts = Object.fromEntries(this.db.all<Actividad>('SELECT * FROM Actividad').map((a) => [a.Clave, a]));
    const refValue = (idA: number, sexo: string, edad: number) => {
      const rows = datos
        .prepare('SELECT * FROM ReferenciaValor WHERE IdRef = ? AND IdA = ? AND Sexo = ? ORDER BY Edad')
        .all(refId, idA, sexo) as unknown as RefRow[];
      const i = Math.min(rows.length - 2, Math.max(0, Math.floor(edad - 6)));
      const w = edad - rows[i].Edad;
      const lerp = (k: 'L' | 'M' | 'S') => rows[i][k] + (rows[i + 1][k] - rows[i][k]) * w;
      return { L: lerp('L'), M: lerp('M'), S: lerp('S') };
    };

    const insI = datos.prepare('INSERT INTO Individuo (IdC, IdGr) VALUES (?,?)');
    const insR = datos.prepare(
      `INSERT INTO Registro (IdI, IdA, IdPA, Lectura, FechaLectura, FechaAlta, EdadAnios, SexoReferencia, FueraDeRango, IdCliente, Valida)
       VALUES (?,?,?,?,?,?,?,?,0,?,1)`,
    );
    let n = 0;
    let lucia: number | null = null;

    for (const [c, curso, etq, baseAge, measured, author] of groups) {
      const idGr = insG.run(c, schoolYear, curso, etq).lastInsertRowid;
      for (let k = 0; k < 24; k++) {
        n++;
        const sexo = k % 2 ? 'F' : 'M';
        const isLucia = k === 1 && etq === 'A' && curso === '1.º ESO';
        const nombre = isLucia ? 'Lucía' : this.pick(sexo === 'M' ? FIRST_NAMES_M : FIRST_NAMES_F);
        const birthDays = Math.round((baseAge + (this.rnd() - 0.5) * 0.9) * 365.25);
        const birth = new Date(new Date(hoy).getTime() - birthDays * 86400000).toISOString().slice(0, 10);
        const idI = Number(insI.run(c, idGr).lastInsertRowid);
        this.identity.register(idI, {
          nif: k % 5 === 4 ? null : syntheticNif(n),
          nombre,
          apellido1: this.pick(LAST_NAMES),
          apellido2: this.pick(LAST_NAMES),
          fechaNac: birth,
          idG: this.identity.genderId(sexo),
        });
        if (isLucia && !lucia) lucia = idI;
        if (!measured) continue;

        const zBase = this.gauss() * 0.8;
        for (const [fecha, delta] of [
          [hace6m, -0.25],
          [hoy, 0],
        ] as const) {
          const edad = (new Date(fecha).getTime() - new Date(birth).getTime()) / (365.25 * 86400000);
          for (const clave of ['peso', 'talla', 'cintura', 'salto', 'dinamometria', 'palier', 'flexion']) {
            if (fecha === hace6m && !['salto', 'palier', 'peso', 'talla'].includes(clave)) continue;
            const p = refValue(acts[clave].IdA, sexo, edad);
            const z = zBase + this.gauss() * 0.6 + (['salto', 'palier', 'dinamometria'].includes(clave) ? delta : 0);
            const raw = p.L === 0 ? p.M * Math.exp(p.S * z) : p.M * (1 + p.L * p.S * z) ** (1 / p.L);
            insR.run(idI, acts[clave].IdA, author, +raw.toFixed(1), fecha, t, +edad.toFixed(2), sexo, `seed-${idI}-${clave}-${fecha}`);
          }
        }
      }
    }

    if (lucia) {
      datos
        .prepare('INSERT INTO VinculoFamilia (IdI, IdU, CodigoHash, FechaAlta) VALUES (?,?,?,?)')
        .run(lucia, family, this.identity.hash(FAMILY_DEMO_CODE), t);
    }
    this.calculation.recalculateAll(refId);
    this.db.createAuditTriggers();
    return { individuos: n, lucia };
  }
}
