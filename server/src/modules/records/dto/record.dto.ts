import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

/** Cada elemento se valida individualmente en el servicio: un registro erróneo no debe bloquear el resto de la cola offline. */
export interface SyncItem {
  idCliente: string;
  idI: number;
  idA: number;
  lectura: number;
  fechaLectura: string;
  observacion?: string;
}

export class SyncRecordsDto {
  @ApiProperty({ description: 'Cola de mediciones pendientes del cliente (idempotente por idCliente)' })
  @IsArray({ message: 'registros[] obligatorio' })
  registros: SyncItem[];
}

export class UpdateRecordDto {
  @ApiProperty() @IsNumber({}, { message: 'Valor no válido' }) lectura: number;
  @ApiPropertyOptional() @IsOptional() @IsString() observacion?: string;
}

export type SyncState = 'creado' | 'duplicado' | 'conflicto' | 'rechazado';
