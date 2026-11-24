import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class ExportQueryDto {
  @ApiPropertyOptional({ enum: ['csv', 'json'], default: 'csv' }) @IsOptional() @IsIn(['csv', 'json']) formato?: 'csv' | 'json';
  @ApiPropertyOptional({ description: 'IdC separados por comas' }) @IsOptional() @IsString() centros?: string;
  @ApiPropertyOptional({ description: 'Claves de prueba separadas por comas' }) @IsOptional() @IsString() pruebas?: string;
  @ApiPropertyOptional({ example: '2026-2027' }) @IsOptional() @IsString() curso?: string;
  @ApiPropertyOptional({ enum: ['1'], description: 'Solo devuelve el número de filas' }) @IsOptional() @IsString() contar?: string;
}
