import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

/**
 * Normaliza todos los errores a `{ error: string, ...extras }`, el contrato que consume el cliente.
 * Los errores no controlados se registran y se devuelven como 500 sin filtrar detalles internos.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const payload =
        typeof body === 'object' && body !== null && 'error' in body && typeof (body as { error: unknown }).error === 'string'
          ? body
          : { error: exception.message };
      return res.status(exception.getStatus()).json(payload);
    }

    this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : String(exception));
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: 'Error interno' });
  }
}
