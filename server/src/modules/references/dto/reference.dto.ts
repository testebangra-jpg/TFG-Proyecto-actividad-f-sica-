import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsInt, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

export class ReferenceValueDto {
  @ApiProperty() @IsInt() idA: number;
  @ApiProperty({ enum: ['M', 'F'] }) @IsString() sexo: string;
  @ApiProperty() @IsNumber() edad: number;
  @ApiProperty() @IsNumber() L: number;
  @ApiProperty() @IsNumber() M: number;
  @ApiProperty() @IsNumber() S: number;
}

export class CreateReferenceDto {
  @ApiProperty() @IsString({ message: 'Obligatorio' }) nombre: string;
  @ApiProperty() @IsString({ message: 'Obligatorio' }) version: string;
  @ApiPropertyOptional() @IsOptional() @IsString() fuente?: string;

  @ApiProperty({ type: [ReferenceValueDto] })
  @IsArray({ message: 'Obligatorio' })
  @ArrayNotEmpty({ message: 'Obligatorio' })
  @ValidateNested({ each: true })
  @Type(() => ReferenceValueDto)
  valores: ReferenceValueDto[];
}
