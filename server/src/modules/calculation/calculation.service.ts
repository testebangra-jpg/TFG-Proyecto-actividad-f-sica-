import { calcular, FilaReferencia, ResultadoLMS } from '@arafit/motor';
import { Injectable } from '@nestjs/common';

import { now } from '@/common/utils/dates';
import { DatabaseService } from '../database/database.service';
import { Actividad, ReferenciaVersion, Registro } from '../database/types';

@Injectable()
export class CalculationService {
  private readonly valuesCache = new Map<string, FilaReferencia[]>();

  constructor(private readonly db: DatabaseService) {}

  activeReference(): ReferenciaVersion | undefined {
    return this.db.get<ReferenciaVersion>('SELECT * FROM ReferenciaVersion WHERE Activa = 1');
  }

  referenceValues(idRef: number, idA: number): FilaReferencia[] {
    const key = `${idRef}:${idA}`;
    let values = this.valuesCache.get(key);
    if (!values) {
      values = this.db.all<FilaReferencia>(
        'SELECT Sexo AS sexo, Edad AS edad, L, M, S FROM ReferenciaValor WHERE IdRef = ? AND IdA = ?',
        idRef,
        idA,
      );
      this.valuesCache.set(key, values);
    }
    return values;
  }

  clearCache() {
    this.valuesCache.clear();
  }

  isOutOfRange(activity: Pick<Actividad, 'ValorMin' | 'ValorMax' | 'AlertaMin' | 'AlertaMax'>, value: number): boolean {
    const outside = (min: number | null, max: number | null) => (min != null && value < min) || (max != null && value > max);
    return outside(activity.ValorMin, activity.ValorMax) || outside(activity.AlertaMin, activity.AlertaMax);
  }

  /** Calcula y guarda el Resultado con una versión de referencia (aditivo: nunca toca el dato bruto). */
  calculateRecord(record: Registro, idRef: number): ResultadoLMS | null {
    const result = calcular({
      valor: record.Lectura,
      edad: record.EdadAnios as number,
      sexo: record.SexoReferencia as string,
      valores: this.referenceValues(idRef, record.IdA),
    });
    this.db.run(
      `INSERT INTO Resultado (IdR, IdRef, Z, Percentil, FechaCalculo) VALUES (?,?,?,?,?)
       ON CONFLICT(IdR, IdRef) DO UPDATE SET Z = excluded.Z, Percentil = excluded.Percentil, FechaCalculo = excluded.FechaCalculo`,
      record.IdR,
      idRef,
      result?.z ?? null,
      result?.percentil ?? null,
      now(),
    );
    return result;
  }

  recalculateAll(idRef: number): number {
    const records = this.db.all<Registro>('SELECT * FROM Registro');
    for (const record of records) this.calculateRecord(record, idRef);
    return records.length;
  }
}
