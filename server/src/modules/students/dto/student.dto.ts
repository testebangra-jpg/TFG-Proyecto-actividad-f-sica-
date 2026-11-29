import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Matches, ValidateIf } from 'class-validator';

export class CreateStudentDto {
  @ApiPropertyOptional({ description: 'Opcional; si se informa, debe ser un NIF/NIE válido' })
  @ValidateIf((o) => !!o.nif)
  @Matches(/^[0-9XYZ][0-9]{7}[A-Z]$/i, { message: 'NIF mal formado' })
  nif?: string;

  @ApiProperty() @IsString({ message: 'Obligatorio' }) @Matches(/\S/, { message: 'Obligatorio' }) nombre: string;
  @ApiPropertyOptional() @IsOptional() @IsString() apellido1?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() apellido2?: string;
  @ApiProperty({ example: '2014-02-01' }) @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha no válida' }) fechaNac: string;
  @ApiProperty({ enum: ['M', 'F'] }) @IsIn(['M', 'F'], { message: 'Obligatorio' }) sexo: 'M' | 'F';
  @ApiProperty() @IsInt({ message: 'Grupo no válido' }) idGr: number;

  @ApiPropertyOptional({ enum: ['misma', 'otra'], description: 'Respuesta a un aviso de posible duplicado' })
  @IsOptional()
  @IsIn(['misma', 'otra'])
  duplicado?: 'misma' | 'otra';
}

export class ChangeGroupDto {
  @ApiProperty({ description: 'Grupo de destino dentro del mismo centro' })
  @IsInt({ message: 'Grupo no válido' })
  idGr: number;
}

export class TransferDto {
  @ApiProperty({ description: 'Centro de destino' })
  @IsInt({ message: 'Centro no válido' })
  idC: number;

  @ApiProperty({ description: 'Grupo de destino en el centro de destino' })
  @IsInt({ message: 'Grupo no válido' })
  idGr: number;
}

export class LinkFamilyDto {
  @ApiProperty() @IsString({ message: 'Código obligatorio' }) codigo: string;
}
