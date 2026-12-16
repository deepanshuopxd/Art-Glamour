import { Global, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CsrfOriginGuard } from './guards/csrf-origin.guard';
import { RolesGuard } from './guards/roles.guard';
import { AdminGuard, OptionalSessionGuard, SessionGuard } from './guards/session.guard';
import { GoogleTokenVerifierService } from './providers/google-verifier.service';

@Global()
@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    GoogleTokenVerifierService,
    SessionGuard,
    OptionalSessionGuard,
    AdminGuard,
    RolesGuard,
    CsrfOriginGuard,
  ],
  exports: [
    AuthService,
    SessionGuard,
    OptionalSessionGuard,
    AdminGuard,
    RolesGuard,
    CsrfOriginGuard,
  ],
})
export class AuthModule {}
