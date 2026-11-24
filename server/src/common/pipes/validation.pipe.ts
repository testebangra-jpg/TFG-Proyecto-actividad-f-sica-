import { BadRequestException, ValidationError, ValidationPipe } from '@nestjs/common';

const firstMessage = (e: ValidationError): string | undefined => Object.values(e.constraints ?? {})[0];

/**
 * ValidationPipe global: respuesta `{ error, errores: { campo: mensaje } }`.
 * Con un único campo erróneo, `error` es el propio mensaje; con varios, 'Datos no válidos'.
 */
export const createValidationPipe = () =>
  new ValidationPipe({
    transform: true,
    whitelist: true,
    exceptionFactory: (errors) => {
      const errores = Object.fromEntries(errors.map((e) => [e.property, firstMessage(e) ?? 'Valor no válido']));
      const messages = Object.values(errores);
      return new BadRequestException({ error: messages.length === 1 ? messages[0] : 'Datos no válidos', errores });
    },
  });
