import { ConflictException, Injectable } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { now } from '@/common/utils/dates';
import { AuditService } from '../audit/audit.service';
import { DatabaseService } from '../database/database.service';
import { Actividad } from '../database/types';
import { CreateActivityDto, UpdateActivityDto } from './dto';

@Injectable()
export class ActivitiesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  list(): Actividad[] {
    return this.db.all<Actividad>('SELECT * FROM Actividad WHERE FechaBaja IS NULL ORDER BY IdA');
  }

  /** Pruebas medibles en pista (excluye las derivadas, como el IMC). */
  listMeasurable(): Actividad[] {
    return this.db.all<Actividad>('SELECT * FROM Actividad WHERE FechaBaja IS NULL AND Derivada = 0 ORDER BY IdA');
  }

  create(ctx: RequestContext, dto: CreateActivityDto) {
    try {
      const r = this.db.run(
        `INSERT INTO Actividad (Clave, Nombre, Descripcion, Unidad, ValorMin, ValorMax, AlertaMin, AlertaMax, Derivada, Nivel, FechaAlta)
         VALUES (?,?,?,?,?,?,?,?,0,?,?)`,
        dto.clave,
        dto.nombre,
        dto.descripcion ?? null,
        dto.unidad ?? null,
        dto.valorMin ?? null,
        dto.valorMax ?? null,
        dto.alertaMin ?? null,
        dto.alertaMax ?? null,
        dto.nivel ?? 'basico',
        now(),
      );
      this.audit.log(ctx, 'crear', 'Actividad', r.lastInsertRowid, dto);
      return { id: r.lastInsertRowid };
    } catch {
      throw new ConflictException({ error: 'Ya existe una prueba con esa clave' });
    }
  }

  update(ctx: RequestContext, id: number, dto: UpdateActivityDto) {
    this.db.run(
      `UPDATE Actividad SET Nombre = COALESCE(?, Nombre), Unidad = COALESCE(?, Unidad),
       ValorMin = ?, ValorMax = ?, AlertaMin = ?, AlertaMax = ?, Nivel = COALESCE(?, Nivel) WHERE IdA = ?`,
      dto.nombre ?? null,
      dto.unidad ?? null,
      dto.valorMin ?? null,
      dto.valorMax ?? null,
      dto.alertaMin ?? null,
      dto.alertaMax ?? null,
      dto.nivel ?? null,
      id,
    );
    this.audit.log(ctx, 'modificar', 'Actividad', id, dto);
    return { ok: true };
  }
}
