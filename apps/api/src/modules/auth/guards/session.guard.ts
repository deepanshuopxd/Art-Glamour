import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
import type { AuthenticatedRequest } from '../decorators/auth.decorators';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'ag_session');
    const rawToken = req.cookies?.[cookieName] as string | undefined;

    if (!rawToken) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Google Sign-In required.',
      });
    }

    const session = await this.authService.validateSessionToken(rawToken);
    if (!session) {
      throw new UnauthorizedException({
        code: 'SESSION_INVALID',
        message: 'Your session has expired or been revoked. Please sign in again.',
      });
    }

    req.authUser = session.user;
    req.authSessionId = session.sessionId;
    return true;
  }
}

@Injectable()
export class OptionalSessionGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'ag_session');
    const rawToken = req.cookies?.[cookieName] as string | undefined;

    if (rawToken) {
      const session = await this.authService.validateSessionToken(rawToken);
      if (session) {
        req.authUser = session.user;
        req.authSessionId = session.sessionId;
      }
    }
    return true;
  }
}

/**
 * Guards all /api/v1/admin/* and /api/v1/auth/admin/me endpoints:
 * requires a dedicated admin session cookie AND active membership in ADMIN_ALLOWED_EMAILS (max 2 Gmails).
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const adminCookieName = this.config.get<string>('ADMIN_SESSION_COOKIE_NAME', 'ag_admin_session');
    const customerCookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'ag_session');
    const adminToken = req.cookies?.[adminCookieName] as string | undefined;
    const customerToken = req.cookies?.[customerCookieName] as string | undefined;

    if (!adminToken) {
      if (customerToken) {
        throw new ForbiddenException({
          code: 'ADMIN_ACCESS_DENIED',
          message: 'Customer accounts cannot access the Admin Dashboard.',
        });
      }
      throw new UnauthorizedException({
        code: 'ADMIN_UNAUTHORIZED',
        message: 'Studio Admin authentication required.',
      });
    }

    const session = await this.authService.validateSessionToken(adminToken);
    if (!session) {
      throw new UnauthorizedException({
        code: 'ADMIN_SESSION_INVALID',
        message: 'Admin session expired or revoked. Please sign in at the Admin portal.',
      });
    }

    const isRoleAdmin = session.user.role === 'ADMIN' || session.user.role === 'SUPER_ADMIN';
    if (!isRoleAdmin || !this.authService.isAllowedAdminEmail(session.user.email)) {
      throw new ForbiddenException({
        code: 'ADMIN_ACCESS_DENIED',
        message: 'This Gmail account is not authorized for Art Glamour Admin access.',
      });
    }

    req.adminUser = session.user;
    req.adminSessionId = session.sessionId;
    return true;
  }
}
