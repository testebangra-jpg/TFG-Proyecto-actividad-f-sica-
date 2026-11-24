import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateCenterDto {
  @ApiProperty() @IsString({ message: 'Obligatorio' }) codigoCentro: string;
  @ApiProperty() @IsString({ message: 'Obligatorio' }) nombre: string;
  @ApiPropertyOptional() @IsOptional() @IsString() descripcion?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() localidad?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() provincia?: string;
}
