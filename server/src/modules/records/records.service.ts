import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { isValidDate, now, today } from '@/common/utils/dates';
import { ActivitiesService } from '../activities/activities.service';
import { AuditService } from '../audit/audit.service';
import { CalculationService } from '../calculation/calculation.service';
import { DatabaseService } from '../database/database.service';
import { Actividad, Individuo, Registro } from '../database/types';
import { IdentityService } from '../identity/identity.service';
import { StudentsService } from '../students/students.service';
import { SyncItem, UpdateRecordDto } from './dto';

@Injectable()
export class RecordsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly identity: IdentityService,
    private readonly audit: AuditService,
    private readonly calculation: CalculationService,
    private readonly activities: ActivitiesService,
    private readonly students: StudentsService,
  ) {}

  /** Descarga offline: todo lo necesario para medir sin conexión. */
  bootstrap(ctx: RequestContext) {
    const escolares = this.students.listForFieldWork(ctx);
    this.audit.log(ctx, 'descarga_offline', 'Individuo', null, { n: escolares.length });
    return { actividades: this.activities.listMeasurable(), grupos: this.students.listGroups(ctx), escolares, hora: now() };
  }

  /** Sincronización idempotente (CU05): cada elemento se resuelve de forma independiente. */
  sync(ctx: RequestContext, items: SyncItem[]) {
    const ref = this.calculation.activeReference();
    const resultados = items.map((item) => {
      try {
        return this.syncOne(ctx, item, ref?.IdRef);
      } catch (e) {
        return { idCliente: item?.idCliente, estado: 'rechazado', error: e instanceof Error ? e.message : 'Error' };
      }
    });
    return { resultados };
  }

  private syncOne(ctx: RequestContext, it: SyncItem, idRef?: number) {
    const already = this.db.get<{ IdR: number }>('SELECT IdR FROM Registro WHERE IdCliente = ?', it.idCliente);
    if (already) return { idCliente: it.idCliente, estado: 'duplicado', idR: already.IdR };

    const student = this.db.get<Individuo>(
      'SELECT * FROM Individuo WHERE IdI = ? AND IdC = ? AND FechaBaja IS NULL',
      it.idI,
      ctx.user.IdC as number,
    );
    const activity = this.db.get<Actividad>('SELECT * FROM Actividad WHERE IdA = ? AND Derivada = 0 AND FechaBaja IS NULL', it.idA);
    const lectura = Number(it.lectura);
    if (!student || !activity || !Number.isFinite(lectura) || !isValidDate(it.fechaLectura) || it.fechaLectura > today()) {
      return { idCliente: it.idCliente, estado: 'rechazado', error: 'Datos no válidos' };
    }

    const ageSex = this.identity.ageAndSex(student.IdI, it.fechaLectura);
    const conflict = this.db.get(
      'SELECT IdR FROM Registro WHERE IdI = ? AND IdA = ? AND FechaLectura = ? AND Valida = 1',
      student.IdI,
      activity.IdA,
      it.fechaLectura,
    );
    const outOfRange = this.calculation.isOutOfRange(activity, lectura) ? 1 : 0;

    const idR = this.db.run(
      `INSERT INTO Registro (IdI, IdA, IdPA, Lectura, FechaLectura, FechaAlta, EdadAnios, SexoReferencia, FueraDeRango, IdCliente, Valida, Observacion)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      student.IdI,
      activity.IdA,
      ctx.user.IdPA as number,
      lectura,
      it.fechaLectura,
      now(),
      ageSex?.edad ?? null,
      ageSex?.sexo ?? null,
      outOfRange,
      it.idCliente,
      conflict ? 0 : 1,
      it.observacion ?? null,
    ).lastInsertRowid;

    if (idRef && ageSex)
      this.calculation.calculateRecord(this.db.get<Registro>('SELECT * FROM Registro WHERE IdR = ?', idR) as Registro, idRef);
    this.audit.log(ctx, 'crear', 'Registro', idR);
    return { idCliente: it.idCliente, estado: conflict ? 'conflicto' : 'creado', idR, fueraDeRango: !!outOfRange };
  }

  conflicts(ctx: RequestContext) {
    const rows = this.db.all<Registro & { Prueba: string; Unidad: string | null }>(
      `SELECT r.*, a.Nombre AS Prueba, a.Unidad FROM Registro r JOIN Actividad a USING (IdA) JOIN Individuo i USING (IdI)
       WHERE i.IdC = ? AND EXISTS (SELECT 1 FROM Registro o WHERE o.IdI = r.IdI AND o.IdA = r.IdA AND o.FechaLectura = r.FechaLectura AND o.Valida <> r.Valida)
       ORDER BY r.IdI, r.IdA, r.IdR`,
      ctx.user.IdC as number,
    );
    return rows.map((r) => ({
      idR: r.IdR,
      idI: r.IdI,
      escolar: this.identity.fullName(r.IdI),
      prueba: r.Prueba,
      unidad: r.Unidad,
      lectura: r.Lectura,
      fecha: r.FechaLectura,
      valida: !!r.Valida,
      propio: r.IdPA === ctx.user.IdPA,
    }));
  }

  private findInCenter(ctx: RequestContext, idR: number): Registro {
    const record = this.db.get<Registro>(
      'SELECT r.* FROM Registro r JOIN Individuo i USING (IdI) WHERE r.IdR = ? AND i.IdC = ?',
      idR,
      ctx.user.IdC as number,
    );
    if (!record) throw new NotFoundException({ error: 'No existe' });
    return record;
  }

  /** Resuelve un conflicto dejando como válido solo el registro elegido. */
  validate(ctx: RequestContext, idR: number) {
    const r = this.findInCenter(ctx, idR);
    this.db.run(
      'UPDATE Registro SET Valida = (IdR = ?) WHERE IdI = ? AND IdA = ? AND FechaLectura = ?',
      r.IdR,
      r.IdI,
      r.IdA,
      r.FechaLectura,
    );
    this.audit.log(ctx, 'validar', 'Registro', r.IdR);
    return { ok: true };
  }

  list(ctx: RequestContext, grupo: number, actividad: number, fecha: string) {
    const rows = this.db.all<Registro>(
      `SELECT r.* FROM Registro r JOIN Individuo i USING (IdI)
       WHERE i.IdC = ? AND i.IdGr = ? AND r.IdA = ? AND r.FechaLectura = ? AND r.Valida = 1`,
      ctx.user.IdC as number,
      grupo,
      actividad,
      fecha,
    );
    return rows.map((r) => ({
      idR: r.IdR,
      idI: r.IdI,
      lectura: r.Lectura,
      fueraDeRango: !!r.FueraDeRango,
      propio: r.IdPA === ctx.user.IdPA,
      observacion: r.Observacion,
    }));
  }

  /** Corregir mediciones propias (CU06 / RF-04.4): la autoría se comprueba en el servidor. */
  update(ctx: RequestContext, idR: number, dto: UpdateRecordDto) {
    const r = this.findInCenter(ctx, idR);
    if (r.IdPA !== ctx.user.IdPA) throw new ForbiddenException({ error: 'Solo puedes corregir las mediciones que registraste tú' });

    const activity = this.db.get<Actividad>('SELECT * FROM Actividad WHERE IdA = ?', r.IdA) as Actividad;
    this.db.run(
      'UPDATE Registro SET Lectura = ?, FechaMod = ?, FueraDeRango = ?, Observacion = COALESCE(?, Observacion) WHERE IdR = ?',
      dto.lectura,
      now(),
      this.calculation.isOutOfRange(activity, dto.lectura) ? 1 : 0,
      dto.observacion ?? null,
      r.IdR,
    );
    this.audit.log(ctx, 'corregir', 'Registro', r.IdR, { anterior: r.Lectura, nuevo: dto.lectura });

    const ref = this.calculation.activeReference();
    if (ref && r.EdadAnios != null)
      this.calculation.calculateRecord(this.db.get<Registro>('SELECT * FROM Registro WHERE IdR = ?', r.IdR) as Registro, ref.IdRef);
    return { ok: true };
  }
}
