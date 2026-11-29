import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { now } from '@/common/utils/dates';
import { AuditService } from '../audit/audit.service';
import { DatabaseService } from '../database/database.service';
import { Grupo, PersAutorizado } from '../database/types';
import { AssignGroupsDto, CreateTeacherDto, DeactivateTeacherDto } from './dto';

@Injectable()
export class TeachersService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  list(ctx: RequestContext) {
    const teachers = this.db.all<PersAutorizado>('SELECT * FROM PersAutorizado WHERE IdC = ? ORDER BY Apellido1', ctx.user.IdC);
    return teachers.map((t) => ({
      ...t,
      grupos: this.db.all<{ IdGr: number }>('SELECT IdGr FROM AsignacionGrupo WHERE IdPA = ?', t.IdPA).map((r) => r.IdGr),
    }));
  }

  assignGroups(ctx: RequestContext, idPA: number, dto: AssignGroupsDto) {
    const teacher = this.db.get<PersAutorizado>(
      'SELECT * FROM PersAutorizado WHERE IdPA = ? AND IdC = ? AND FechaBaja IS NULL',
      idPA,
      ctx.user.IdC as number,
    );
    if (!teacher) throw new NotFoundException({ error: 'No existe' });

    for (const idGr of dto.grupos) {
      if (!this.db.get<Grupo>('SELECT 1 FROM Grupo WHERE IdGr = ? AND IdC = ?', idGr, ctx.user.IdC as number))
        throw new BadRequestException({ error: `Grupo ${idGr} no válido` });
    }

    const timestamp = now();
    this.db.transaction(() => {
      this.db.run('DELETE FROM AsignacionGrupo WHERE IdPA = ?', idPA);
      for (const idGr of dto.grupos) {
        this.db.run('INSERT INTO AsignacionGrupo (IdPA, IdGr, FechaAlta) VALUES (?,?,?)', idPA, idGr, timestamp);
      }
    });
    this.audit.log(ctx, 'asignar_grupos', 'PersAutorizado', idPA, { grupos: dto.grupos });
    return { ok: true };
  }

  teacherGroups(idPA: number): number[] {
    return this.db.all<{ IdGr: number }>('SELECT IdGr FROM AsignacionGrupo WHERE IdPA = ?', idPA).map((r) => r.IdGr);
  }

  create(ctx: RequestContext, dto: CreateTeacherDto) {
    const correo = dto.correo.toLowerCase();
    if (this.db.get('SELECT 1 FROM Usuario WHERE Correo = ?', correo))
      throw new ConflictException({ error: 'Ya existe una cuenta con ese correo' });

    const { idPA, idU } = this.db.transaction(() => {
      const idPA = this.db.run(
        'INSERT INTO PersAutorizado (IdC, NIF, Nombre, Apellido1, Apellido2, FechaAlta) VALUES (?,?,?,?,?,?)',
        ctx.user.IdC,
        dto.nif,
        dto.nombre,
        dto.apellido1 ?? null,
        dto.apellido2 ?? null,
        now(),
      ).lastInsertRowid;
      const idU = this.db.run(
        'INSERT INTO Usuario (IdC, IdPA, IdExterno, Perfil, Correo, Nombre, FechaAlta) VALUES (?,?,?,?,?,?,?)',
        ctx.user.IdC,
        idPA,
        `demo|${dto.correo}`,
        'profesorado',
        correo,
        `${dto.nombre} ${dto.apellido1 ?? ''}`.trim(),
        now(),
      ).lastInsertRowid;
      return { idPA, idU };
    });
    this.audit.log(ctx, 'crear', 'PersAutorizado', idPA, { correo: dto.correo });
    return { idPA, idU };
  }

  /** Baja del docente con traspaso obligatorio de sus registros (RF-01.3). */
  deactivate(ctx: RequestContext, id: number, dto: DeactivateTeacherDto) {
    const teacher = this.db.get<PersAutorizado>('SELECT * FROM PersAutorizado WHERE IdPA = ? AND IdC = ?', id, ctx.user.IdC as number);
    if (!teacher) throw new NotFoundException({ error: 'No existe' });

    const destino = dto.traspasarA;
    const registros = (this.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM Registro WHERE IdPA = ?', teacher.IdPA) as { n: number }).n;
    if (registros && !destino) {
      throw new ConflictException({ error: 'El docente tiene registros: elige a quién traspasarlos (RF-01.3)', registros });
    }
    if (
      destino &&
      !this.db.get(
        'SELECT 1 FROM PersAutorizado WHERE IdPA = ? AND IdC = ? AND FechaBaja IS NULL AND IdPA <> ?',
        destino,
        ctx.user.IdC as number,
        teacher.IdPA,
      )
    ) {
      throw new BadRequestException({ error: 'El docente destino no es válido' });
    }

    this.db.transaction(() => {
      if (registros) this.db.run('UPDATE Registro SET IdPA = ? WHERE IdPA = ?', destino as number, teacher.IdPA);
      this.db.run('UPDATE PersAutorizado SET FechaBaja = ? WHERE IdPA = ?', now(), teacher.IdPA);
      this.db.run('UPDATE Usuario SET FechaBaja = ? WHERE IdPA = ?', now(), teacher.IdPA);
    });
    this.audit.log(ctx, 'baja', 'PersAutorizado', teacher.IdPA, { traspasados: registros, destino: destino ?? null });
    return { ok: true, traspasados: registros };
  }
}
