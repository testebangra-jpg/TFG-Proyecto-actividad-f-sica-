import { ConflictException, Injectable } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { now } from '@/common/utils/dates';
import { AuditService } from '../audit/audit.service';
import { DatabaseService } from '../database/database.service';
import { Centro } from '../database/types';
import { CreateCenterDto } from './dto';

@Injectable()
export class CentersService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  list(): Centro[] {
    return this.db.all<Centro>('SELECT * FROM Centro ORDER BY Nombre');
  }

  create(ctx: RequestContext, dto: CreateCenterDto) {
    try {
      const r = this.db.run(
        'INSERT INTO Centro (CodigoCentro, Nombre, Descripcion, Localidad, Provincia, FechaAlta) VALUES (?,?,?,?,?,?)',
        dto.codigoCentro,
        dto.nombre,
        dto.descripcion ?? null,
        dto.localidad ?? null,
        dto.provincia ?? null,
        now(),
      );
      this.audit.log(ctx, 'crear', 'Centro', r.lastInsertRowid, dto);
      return { id: r.lastInsertRowid };
    } catch {
      throw new ConflictException({ error: 'Ya existe un centro con ese código' });
    }
  }

  deactivate(ctx: RequestContext, id: number) {
    this.db.run('UPDATE Centro SET FechaBaja = ? WHERE IdC = ?', now(), id);
    this.audit.log(ctx, 'baja', 'Centro', id);
    return { ok: true };
  }
}
