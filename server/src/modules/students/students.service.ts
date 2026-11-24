import crypto from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { isValidDate, now, today } from '@/common/utils/dates';
import { AuditService } from '../audit/audit.service';
import { DatabaseService } from '../database/database.service';
import { Grupo, Individuo, VinculoFamilia } from '../database/types';
import { IdentityService } from '../identity/identity.service';
import { CreateStudentDto } from './dto';

@Injectable()
export class StudentsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly identity: IdentityService,
    private readonly audit: AuditService,
  ) {}

  // --- Grupos ---
  listGroups(ctx: RequestContext): Grupo[] {
    return this.db.all<Grupo>('SELECT * FROM Grupo WHERE IdC = ? ORDER BY Curso, Etiqueta', ctx.user.IdC);
  }

  // --- Escolares ---
  toDto(i: Individuo) {
    const d = this.identity.personData(i.IdI);
    return {
      idI: i.IdI,
      idGr: i.IdGr,
      baja: !!i.FechaBaja,
      nombre: d?.nombre,
      apellido1: d?.apellido1,
      apellido2: d?.apellido2,
      nif: d?.nif ?? null,
      fechaNac: d?.fechaNac,
      genero: d?.genero,
      sexo: d?.sexo,
    };
  }

  list(ctx: RequestContext, grupo?: number) {
    const students = grupo
      ? this.db.all<Individuo>('SELECT * FROM Individuo WHERE IdC = ? AND IdGr = ? ORDER BY IdI', ctx.user.IdC, grupo)
      : this.db.all<Individuo>('SELECT * FROM Individuo WHERE IdC = ? ORDER BY IdI', ctx.user.IdC);
    this.audit.log(ctx, 'listar', 'Individuo', null, { grupo: grupo ?? null });
    return students.map((i) => this.toDto(i));
  }

  /** Datos mínimos para trabajar sin conexión (nombre y apellido; nunca NIF ni fecha de nacimiento). */
  listForFieldWork(ctx: RequestContext) {
    return this.db.all<Individuo>('SELECT * FROM Individuo WHERE IdC = ? AND FechaBaja IS NULL ORDER BY IdI', ctx.user.IdC).map((i) => {
      const d = this.identity.personData(i.IdI);
      return { idI: i.IdI, idGr: i.IdGr, nombre: [d?.nombre, d?.apellido1].filter(Boolean).join(' ') };
    });
  }

  create(ctx: RequestContext, dto: CreateStudentDto): { status: 200 | 201; body: Record<string, unknown> } {
    const errores: Record<string, string> = {};
    if (!isValidDate(dto.fechaNac) || dto.fechaNac > today()) errores.fechaNac = 'Fecha no válida';
    const group = this.db.get<Grupo>('SELECT * FROM Grupo WHERE IdGr = ? AND IdC = ?', dto.idGr, ctx.user.IdC as number);
    if (!group) errores.idGr = 'Grupo no válido';
    if (Object.keys(errores).length) throw new BadRequestException({ error: 'Datos no válidos', errores });

    const duplicate = this.identity.findDuplicate(dto);
    if (duplicate && dto.duplicado !== 'otra') {
      if (dto.duplicado === 'misma') return { status: 200, body: { idI: duplicate, reutilizado: true } };
      const existing = this.db.get<Individuo>('SELECT * FROM Individuo WHERE IdI = ?', duplicate) as Individuo;
      throw new ConflictException({ error: 'Posible duplicado', duplicadoDe: duplicate, escolar: this.toDto(existing) });
    }

    const idI = this.db.transaction(() => {
      const id = this.db.run('INSERT INTO Individuo (IdC, IdGr) VALUES (?,?)', ctx.user.IdC as number, dto.idGr).lastInsertRowid;
      this.identity.register(id, { ...dto, idG: this.identity.genderId(dto.sexo) });
      return id;
    });
    this.audit.log(ctx, 'crear', 'Individuo', idI);
    return { status: 201, body: { idI } };
  }

  deactivate(ctx: RequestContext, id: number) {
    const r = this.db.run('UPDATE Individuo SET FechaBaja = ? WHERE IdI = ? AND IdC = ?', now(), id, ctx.user.IdC as number);
    if (!r.changes) throw new NotFoundException({ error: 'No existe' });
    this.audit.log(ctx, 'baja', 'Individuo', id);
    return { ok: true };
  }

  // --- Familias ---
  createFamilyCode(ctx: RequestContext, idI: number) {
    if (!this.db.get('SELECT 1 FROM Individuo WHERE IdI = ? AND IdC = ?', idI, ctx.user.IdC as number))
      throw new NotFoundException({ error: 'No existe' });
    const codigo = crypto.randomBytes(4).toString('hex').toUpperCase();
    this.db.run('INSERT INTO VinculoFamilia (IdI, CodigoHash, FechaAlta) VALUES (?,?,?)', idI, this.identity.hash(codigo), now());
    this.audit.log(ctx, 'crear', 'VinculoFamilia', idI);
    return { codigo };
  }

  linkFamily(ctx: RequestContext, codigo: string) {
    const link = this.db.get<VinculoFamilia>(
      'SELECT * FROM VinculoFamilia WHERE CodigoHash = ? AND IdU IS NULL',
      this.identity.hash(codigo),
    );
    if (!link) throw new NotFoundException({ error: 'Código no válido o ya utilizado' });
    this.db.run('UPDATE VinculoFamilia SET IdU = ? WHERE IdV = ?', ctx.user.IdU, link.IdV);
    this.audit.log(ctx, 'vincular', 'VinculoFamilia', link.IdV);
    return { ok: true };
  }

  familyStudents(ctx: RequestContext) {
    return this.db
      .all<{ IdI: number }>('SELECT IdI FROM VinculoFamilia WHERE IdU = ?', ctx.user.IdU)
      .map((v) => ({ idI: v.IdI, nombre: this.identity.fullName(v.IdI) }));
  }
}
