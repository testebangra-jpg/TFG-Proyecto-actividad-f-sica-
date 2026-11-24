import { Injectable, NotFoundException } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { now } from '@/common/utils/dates';
import { AuditService } from '../audit/audit.service';
import { CalculationService } from '../calculation/calculation.service';
import { DatabaseService } from '../database/database.service';
import { CreateReferenceDto } from './dto';

@Injectable()
export class ReferencesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly calculation: CalculationService,
  ) {}

  list() {
    return this.db.all(
      'SELECT r.*, (SELECT COUNT(*) FROM ReferenciaValor v WHERE v.IdRef = r.IdRef) AS Filas FROM ReferenciaVersion r ORDER BY IdRef DESC',
    );
  }

  create(ctx: RequestContext, dto: CreateReferenceDto) {
    const idRef = this.db.transaction(() => {
      const id = this.db.run(
        'INSERT INTO ReferenciaVersion (Nombre, Fuente, Version, FechaCarga, Activa) VALUES (?,?,?,?,0)',
        dto.nombre,
        dto.fuente ?? null,
        dto.version,
        now(),
      ).lastInsertRowid;
      const insert = this.db.datos.prepare('INSERT INTO ReferenciaValor (IdRef, IdA, Sexo, Edad, L, M, S) VALUES (?,?,?,?,?,?,?)');
      for (const v of dto.valores) insert.run(id, v.idA, v.sexo, v.edad, v.L, v.M, v.S);
      return id;
    });
    this.audit.log(ctx, 'cargar_referencia', 'ReferenciaVersion', idRef, {
      nombre: dto.nombre,
      version: dto.version,
      filas: dto.valores.length,
    });
    return { id: idRef };
  }

  /** Activa otra versión y recalcula todos los resultados sin tocar el dato bruto (RF-05). */
  activate(ctx: RequestContext, id: number) {
    if (!this.db.get('SELECT 1 FROM ReferenciaVersion WHERE IdRef = ?', id)) throw new NotFoundException({ error: 'No existe' });
    this.db.run('UPDATE ReferenciaVersion SET Activa = (IdRef = ?)', id);
    this.calculation.clearCache();
    const recalculados = this.calculation.recalculateAll(id);
    this.audit.log(ctx, 'activar_referencia', 'ReferenciaVersion', id, { recalculados });
    return { ok: true, recalculados };
  }
}
