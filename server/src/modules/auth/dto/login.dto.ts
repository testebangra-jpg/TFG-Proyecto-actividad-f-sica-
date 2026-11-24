import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'marta@arafit.test' })
  @IsString({ message: 'Correo obligatorio' })
  correo: string;
}
