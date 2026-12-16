import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

const MUTATION_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

/**
 * Protects cookie-authenticated state-changing endpoints against cross-site request forgery
 * by enforcing that an explicit Origin or Referer header matches CORS_ORIGIN allowlist.
 */
@Injectable()
export class CsrfOriginGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (!MUTATION_METHODS.has(req.method.toUpperCase())) {
      return true;
    }

    const cookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'ag_session');
    const adminCookieName = this.config.get<string>('ADMIN_SESSION_COOKIE_NAME', 'ag_admin_session');
    const hasSessionCookie = Boolean(req.cookies?.[cookieName] || req.cookies?.[adminCookieName]);
    if (!hasSessionCookie) {
      return true;
    }

    const originHeader = req.header('origin');
    const refererHeader = req.header('referer');
    const source = originHeader || refererHeader;

    if (!source) {
      return true;
    }

    const allowedOrigins = this.config
      .get<string>('CORS_ORIGIN', 'http://localhost:3000')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    try {
      const parsedOrigin = new URL(source).origin;
      if (!allowedOrigins.includes(parsedOrigin)) {
        throw new ForbiddenException({
          code: 'CSRF_ORIGIN_REJECTED',
          message: 'Cross-origin request rejected.',
        });
      }
    } catch (err) {
      if (err instanceof ForbiddenException) throw err;
      throw new ForbiddenException({
        code: 'CSRF_ORIGIN_REJECTED',
        message: 'Invalid request origin header.',
      });
    }

    return true;
  }
}
