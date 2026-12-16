import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  googleLoginSchema,
  type GoogleLoginDto,
  type SanitizedAuthUserDto,
} from './auth.dto';
import { AuthService } from './auth.service';
import { CurrentUser, type AuthenticatedRequest } from './decorators/auth.decorators';
import { AdminGuard, OptionalSessionGuard, SessionGuard } from './guards/session.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  private setCookie(
    res: Response,
    cookieName: string,
    token: string,
    maxAgeMs: number,
  ): void {
    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    res.cookie(cookieName, token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: maxAgeMs,
    });
  }

  private clearCookie(res: Response, cookieName: string): void {
    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    res.clearCookie(cookieName, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
    });
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async customerGoogleLogin(
    @Body(new ZodValidationPipe(googleLoginSchema)) dto: GoogleLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.loginCustomerWithGoogle(dto.idToken, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
    const cookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'ag_session');
    this.setCookie(res, cookieName, result.sessionToken, result.maxAgeMs);
    return { user: result.user };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(OptionalSessionGuard)
  async customerLogout(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (req.authSessionId) {
      await this.authService.revokeSession(req.authSessionId);
    }
    const cookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'ag_session');
    this.clearCookie(res, cookieName);
    return { loggedOut: true };
  }

  @Get('session')
  @UseGuards(OptionalSessionGuard)
  getOptionalCustomerSession(@Req() req: AuthenticatedRequest) {
    return {
      authenticated: Boolean(req.authUser),
      user: req.authUser ?? null,
    };
  }

  @Get('me')
  @UseGuards(SessionGuard)
  getCurrentCustomer(@CurrentUser() currentUser: SanitizedAuthUserDto) {
    return { user: currentUser };
  }

  @Post('admin/google')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  async adminGoogleLogin(
    @Body(new ZodValidationPipe(googleLoginSchema)) dto: GoogleLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.loginAdminWithGoogle(dto.idToken, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
    const cookieName = this.config.get<string>('ADMIN_SESSION_COOKIE_NAME', 'ag_admin_session');
    this.setCookie(res, cookieName, result.sessionToken, result.maxAgeMs);
    return { user: result.user };
  }

  @Post('admin/logout')
  @HttpCode(HttpStatus.OK)
  async adminLogout(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cookieName = this.config.get<string>('ADMIN_SESSION_COOKIE_NAME', 'ag_admin_session');
    const rawToken = req.cookies?.[cookieName] as string | undefined;
    if (rawToken) {
      const session = await this.authService.validateSessionToken(rawToken);
      if (session) {
        await this.authService.revokeSession(session.sessionId);
      }
    }
    this.clearCookie(res, cookieName);
    return { loggedOut: true };
  }

  @Get('admin/me')
  @UseGuards(AdminGuard)
  getCurrentAdmin(@CurrentUser() adminUser: SanitizedAuthUserDto) {
    return { user: adminUser };
  }
}
