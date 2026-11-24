import { Injectable } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { now } from '@/common/utils/dates';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AuditService {
  constructor(private readonly db: DatabaseService) {}

  log(
    ctx: Partial<RequestContext> | undefined,
    accion: string,
    entidad?: string | null,
    idEntidad?: string | number | bigint | null,
    detalle?: unknown,
  ) {
    this.db.run(
      'INSERT INTO EventoAuditoria (IdU, FechaHora, IP, Accion, Entidad, IdEntidad, Detalle) VALUES (?,?,?,?,?,?,?)',
      ctx?.user?.IdU ?? null,
      now(),
      ctx?.ip ?? null,
      accion,
      entidad ?? null,
      idEntidad == null ? null : String(idEntidad),
      detalle == null ? null : JSON.stringify(detalle),
    );
  }

  list(limit = 100) {
    return this.db.all(
      'SELECT e.*, u.Correo FROM EventoAuditoria e LEFT JOIN Usuario u USING (IdU) ORDER BY IdE DESC LIMIT ?',
      Math.min(limit || 100, 500),
    );
  }
}
