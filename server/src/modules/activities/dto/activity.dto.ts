import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateActivityDto {
  @ApiPropertyOptional() @IsOptional() @IsString() nombre?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() unidad?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() valorMin?: number | null;
  @ApiPropertyOptional() @IsOptional() @IsNumber() valorMax?: number | null;
  @ApiPropertyOptional() @IsOptional() @IsNumber() alertaMin?: number | null;
  @ApiPropertyOptional() @IsOptional() @IsNumber() alertaMax?: number | null;
  @ApiPropertyOptional({ enum: ['basico', 'avanzado'] }) @IsOptional() @IsIn(['basico', 'avanzado']) nivel?: 'basico' | 'avanzado';
}

export class CreateActivityDto extends OmitType(UpdateActivityDto, ['nombre'] as const) {
  @ApiProperty() @IsString({ message: 'Obligatorio' }) clave: string;
  @ApiProperty() @IsString({ message: 'Obligatorio' }) nombre: string;
  @ApiPropertyOptional() @IsOptional() @IsString() descripcion?: string;
}
