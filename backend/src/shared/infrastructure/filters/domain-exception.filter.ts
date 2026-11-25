import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  DomainException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../domain/exceptions/domain.exception';

/**
 * Traduce excepciones puras de dominio y HttpException al contrato uniforme:
 * { "error": "mensaje legible", "status_code": 4xx }
 */
@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof BusinessRuleViolationException) {
      response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        error: exception.message,
        status_code: HttpStatus.UNPROCESSABLE_ENTITY,
      });
      return;
    }

    if (exception instanceof EntityNotFoundDomainException) {
      response.status(HttpStatus.NOT_FOUND).json({
        error: exception.message,
        status_code: HttpStatus.NOT_FOUND,
      });
      return;
    }

    if (exception instanceof ForbiddenDomainException) {
      response.status(HttpStatus.FORBIDDEN).json({
        error: exception.message,
        status_code: HttpStatus.FORBIDDEN,
      });
      return;
    }

    if (exception instanceof ConflictDomainException) {
      response.status(HttpStatus.CONFLICT).json({
        error: exception.message,
        status_code: HttpStatus.CONFLICT,
      });
      return;
    }

    if (exception instanceof DomainException) {
      response.status(HttpStatus.BAD_REQUEST).json({
        error: exception.message,
        status_code: HttpStatus.BAD_REQUEST,
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const message =
        typeof body === 'string'
          ? body
          : Array.isArray((body as { message?: unknown }).message)
            ? (body as { message: string[] }).message.join('; ')
            : ((body as { message?: string }).message ?? 'Error en la solicitud.');
      response.status(status).json({
        error: message,
        status_code: status,
      });
      return;
    }

    const fallback = exception instanceof Error ? exception.message : 'Error interno del servidor.';
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: fallback,
      status_code: HttpStatus.INTERNAL_SERVER_ERROR,
    });
  }
}
