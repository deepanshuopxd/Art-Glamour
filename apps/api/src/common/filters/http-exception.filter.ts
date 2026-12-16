import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

export interface SanitizedErrorBody {
  statusCode: number;
  code: string;
  message: string;
  details?: Record<string, unknown>;
  errors?: Array<{ field: string; message: string }>;
  requestId?: string;
  timestamp: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { requestId?: string }>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected error occurred. Please try again.';
    let details: Record<string, unknown> | undefined;
    let errors: Array<{ field: string; message: string }> | undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const resBody = exception.getResponse();

      if (typeof resBody === 'string') {
        message = resBody;
        code = this.statusToCode(statusCode);
      } else if (typeof resBody === 'object' && resBody !== null) {
        const obj = resBody as Record<string, unknown>;
        code = typeof obj.code === 'string' ? obj.code : this.statusToCode(statusCode);
        message =
          typeof obj.message === 'string'
            ? obj.message
            : Array.isArray(obj.message)
              ? obj.message.join(', ')
              : message;
        if (obj.details && typeof obj.details === 'object' && !Array.isArray(obj.details)) {
          details = obj.details as Record<string, unknown>;
        }
        if (Array.isArray(obj.errors)) {
          errors = obj.errors as Array<{ field: string; message: string }>;
        }
      }
    } else if (
      typeof exception === 'object' &&
      exception !== null &&
      ('type' in exception || 'statusCode' in exception || 'status' in exception) &&
      ((exception as { type?: string }).type === 'entity.too.large' ||
        (exception as { statusCode?: number; status?: number }).statusCode === 413 ||
        (exception as { statusCode?: number; status?: number }).status === 413)
    ) {
      statusCode = HttpStatus.PAYLOAD_TOO_LARGE;
      code = 'PAYLOAD_TOO_LARGE';
      message = 'Request payload exceeds the maximum allowed size.';
    } else if (
      exception instanceof SyntaxError &&
      'type' in exception &&
      (exception as { type?: string }).type === 'entity.parse.failed'
    ) {
      statusCode = HttpStatus.BAD_REQUEST;
      code = 'INVALID_JSON';
      message = 'Malformed JSON request body.';
    } else {
      // Never expose raw DB, stack, or internal error messages to public API clients
      this.logger.error(
        `Unhandled error on ${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const payload: SanitizedErrorBody = {
      statusCode,
      code,
      message,
      ...(details ? { details } : {}),
      ...(errors ? { errors } : {}),
      ...(request.requestId ? { requestId: request.requestId } : {}),
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(payload);
  }

  private statusToCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDATION_ERROR';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'RATE_LIMITED';
      default:
        return status >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR';
    }
  }
}
