import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsInt, IsOptional, IsString, Matches } from 'class-validator';

export class CreateTeacherDto {
  @ApiProperty() @Matches(/^[0-9XYZ][0-9]{7}[A-Z]$/i, { message: 'NIF mal formado' }) nif: string;
  @ApiProperty() @IsString({ message: 'Nombre obligatorio' }) nombre: string;
  @ApiProperty() @IsEmail({}, { message: 'Correo no válido' }) correo: string;
  @ApiPropertyOptional() @IsOptional() @IsString() apellido1?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() apellido2?: string;
}

export class DeactivateTeacherDto {
  @ApiPropertyOptional({ description: 'IdPA del docente que recibe los registros (RF-01.3)' })
  @IsOptional()
  @IsInt()
  traspasarA?: number;
}
