import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Request } from 'express';
import type { SanitizedAuthUserDto } from '../auth.dto';

export const ROLES_METADATA_KEY = 'ag_roles';
export const Roles = (...roles: Array<'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN'>) =>
  SetMetadata(ROLES_METADATA_KEY, roles);

export interface AuthenticatedRequest extends Request {
  authUser?: SanitizedAuthUserDto;
  authSessionId?: string;
  adminUser?: SanitizedAuthUserDto;
  adminSessionId?: string;
  requestId?: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SanitizedAuthUserDto | undefined => {
    const req = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return req.adminUser ?? req.authUser;
  },
);
