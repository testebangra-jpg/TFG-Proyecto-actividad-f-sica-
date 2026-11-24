import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class ImportRow {
  @ApiProperty() @IsNumber() idI: number;
  @ApiProperty() @IsString() prueba: string;
  @ApiProperty() @IsNumber() valor: number;
  @ApiProperty() @IsString() fecha: string;
  @ApiProperty() @IsOptional() @IsString() observacion?: string;
}

export class ImportDto {
  @ApiProperty({ type: [ImportRow] }) @IsArray() registros: ImportRow[];
}
