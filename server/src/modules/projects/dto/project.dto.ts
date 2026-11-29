import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsInt, IsOptional, IsString, Matches } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty() @IsString({ message: 'Nombre obligatorio' }) nombre: string;
  @ApiPropertyOptional() @IsOptional() @IsString() descripcion?: string;
  @ApiProperty({ example: '2026-09-01' }) @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida' }) fechaInicio: string;
  @ApiPropertyOptional({ example: '2027-06-30' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida' })
  fechaFin?: string;
}

export class UpdateProjectDto {
  @ApiPropertyOptional() @IsOptional() @IsString() nombre?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() descripcion?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida' }) fechaInicio?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida' }) fechaFin?: string;
}

export class AssignCentersDto {
  @ApiProperty({ type: [Number] })
  @IsArray()
  @IsInt({ each: true })
  centros: number[];
}

export class AssignResearchersDto {
  @ApiProperty({ type: [Number] })
  @IsArray()
  @IsInt({ each: true })
  investigadores: number[];
}
