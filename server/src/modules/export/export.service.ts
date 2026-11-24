import { Injectable, NotFoundException } from '@nestjs/common';

import { RequestContext } from '@/common/request-context';
import { isValidDate, now, today } from '@/common/utils/dates';
import { AuditService } from '../audit/audit.service';
import { CalculationService } from '../calculation/calculation.service';
import { DatabaseService } from '../database/database.service';
import { Actividad, Individuo, Registro, SqlValue } from '../database/types';
import { IdentityService } from '../identity/identity.service';
import { ExportQueryDto, ImportRow } from './dto';

type Row = Record<string, SqlValue>;

const splitList = (value?: string): string[] => (value ?? '').split(',').filter(Boolean);

@Injectable()
export class ExportService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly calculation: CalculationService,
    private readonly identity: IdentityService,
  ) {}

  /** Exportación pseudonimizada (CU09): nunca incluye NIF, nombre ni fecha de nacimiento. */
  run(ctx: RequestContext, query: ExportQueryDto): { count: number } | { format: 'json'; rows: Row[] } | { format: 'csv'; csv: string } {
    const format = query.formato === 'json' ? 'json' : 'csv';
    const conditions = ['r.Valida = 1'];
    const params: SqlValue[] = [];
    const centros = splitList(query.centros);
    const pruebas = splitList(query.pruebas);

    if (centros.length) {
      conditions.push(`c.IdC IN (${centros.map(() => '?').join(',')})`);
      params.push(...centros);
    }
    if (pruebas.length) {
      conditions.push(`a.Clave IN (${pruebas.map(() => '?').join(',')})`);
      params.push(...pruebas);
    }
    if (query.curso) {
      conditions.push('g.CursoEscolar = ?');
      params.push(query.curso);
    }

    const ref = this.calculation.activeReference();
    const rows = this.db.all<Row>(
      `SELECT r.IdI AS idI, r.SexoReferencia AS sexo, r.EdadAnios AS edadExacta, c.CodigoCentro AS codigoCentro, a.Clave AS prueba,
         r.Lectura AS valor, r.FechaLectura AS fecha, res.Z AS z, res.Percentil AS percentil, rv.Version AS versionReferencia
       FROM Registro r JOIN Actividad a USING (IdA) JOIN Individuo i USING (IdI) JOIN Centro c ON c.IdC = i.IdC LEFT JOIN Grupo g ON g.IdGr = i.IdGr
       LEFT JOIN Resultado res ON res.IdR = r.IdR AND res.IdRef = ? LEFT JOIN ReferenciaVersion rv ON rv.IdRef = res.IdRef
       WHERE ${conditions.join(' AND ')} ORDER BY r.IdI, a.IdA, r.FechaLectura`,
      ref?.IdRef ?? 0,
      ...params,
    );

    const countOnly = query.contar === '1';
    if (!rows.length && !countOnly) throw new NotFoundException({ error: 'La selección no devuelve registros' });
    this.audit.log(ctx, 'exportar', 'Registro', null, {
      formato: format,
      centros,
      pruebas,
      curso: query.curso ?? null,
      filas: rows.length,
    });

    if (countOnly) return { count: rows.length };
    if (format === 'json') return { format, rows };
    const columns = Object.keys(rows[0]);
    const csv = [columns.join(','), ...rows.map((row) => columns.map((c) => row[c] ?? '').join(','))].join('\n');
    return { format, csv };
  }

  /** Importa un CSV parseado como array de registros (CU10). Solo admin puede importar. */
  import(ctx: RequestContext, rows: ImportRow[]): { importados: number; rechazados: { linea: number; error: string }[] } {
    const ref = this.calculation.activeReference();
    const activities = Object.fromEntries(
      this.db.all<Actividad>('SELECT * FROM Actividad WHERE FechaBaja IS NULL').map((a) => [a.Clave, a]),
    );
    const importados: number[] = [];
    const rechazados: { linea: number; error: string }[] = [];

    this.db.transaction(() => {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const lineNum = i + 1;

        const activity = activities[row.prueba];
        if (!activity || activity.Derivada) {
          rechazados.push({ linea: lineNum, error: `Prueba desconocida o derivada: ${row.prueba}` });
          continue;
        }

        const student = this.db.get<Individuo>('SELECT * FROM Individuo WHERE IdI = ? AND FechaBaja IS NULL', row.idI);
        if (!student) {
          rechazados.push({ linea: lineNum, error: `Escolar ${row.idI} no encontrado o dado de baja` });
          continue;
        }

        const lectura = Number(row.valor);
        if (!Number.isFinite(lectura)) {
          rechazados.push({ linea: lineNum, error: `Valor no numérico: ${row.valor}` });
          continue;
        }

        if (!isValidDate(row.fecha) || row.fecha > today()) {
          rechazados.push({ linea: lineNum, error: `Fecha no válida: ${row.fecha}` });
          continue;
        }

        const ageSex = this.identity.ageAndSex(student.IdI, row.fecha);
        const outOfRange = this.calculation.isOutOfRange(activity, lectura) ? 1 : 0;
        const idCliente = `import-${Date.now()}-${i}`;

        const idR = this.db.run(
          `INSERT INTO Registro (IdI, IdA, IdPA, Lectura, FechaLectura, FechaAlta, EdadAnios, SexoReferencia, FueraDeRango, IdCliente, Valida, Observacion)
           VALUES (?,?,?,?,?,?,?,?,?,?,1,?)`,
          student.IdI,
          activity.IdA,
          ctx.user.IdPA ?? ctx.user.IdU,
          lectura,
          row.fecha,
          now(),
          ageSex?.edad ?? null,
          ageSex?.sexo ?? null,
          outOfRange,
          idCliente,
          row.observacion ?? null,
        ).lastInsertRowid;

        if (ref && ageSex) {
          this.calculation.calculateRecord(this.db.get<Registro>('SELECT * FROM Registro WHERE IdR = ?', idR) as Registro, ref.IdRef);
        }

        importados.push(Number(idR));
      }
    });

    this.audit.log(ctx, 'importar', 'Registro', null, { importados: importados.length, rechazados: rechazados.length });
    return { importados: importados.length, rechazados };
  }

  /** Parsea texto CSV a filas. Espera cabeceras: idI, prueba, valor, fecha[, observacion]. */
  parseCsv(text: string): ImportRow[] {
    const lines = text.trim().split('\n');
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const idxIdI = headers.indexOf('idi');
    const idxPrueba = headers.indexOf('prueba');
    const idxValor = headers.indexOf('valor');
    const idxFecha = headers.indexOf('fecha');
    const idxObs = headers.indexOf('observacion');
    if (idxIdI < 0 || idxPrueba < 0 || idxValor < 0 || idxFecha < 0) {
      throw new NotFoundException({ error: 'CSV debe tener cabeceras: idI, prueba, valor, fecha' });
    }
    return lines
      .slice(1)
      .filter((l) => l.trim())
      .map((line) => {
        const cols = line.split(',').map((c) => c.trim());
        return {
          idI: Number(cols[idxIdI]),
          prueba: cols[idxPrueba],
          valor: Number(cols[idxValor]),
          fecha: cols[idxFecha],
          observacion: idxObs >= 0 ? cols[idxObs] || undefined : undefined,
        };
      });
  }
}
