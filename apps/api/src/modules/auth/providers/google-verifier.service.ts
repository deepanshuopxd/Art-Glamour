import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';

export interface VerifiedGoogleProfile {
  subject: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
}

@Injectable()
export class GoogleTokenVerifierService {
  private readonly oauthClient = new OAuth2Client();

  constructor(private readonly config: ConfigService) {}

  async verifyIdToken(idToken: string): Promise<VerifiedGoogleProfile> {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID')?.trim();
    if (!clientId || clientId.includes('REPLACE_WITH_GOOGLE_OAUTH_CLIENT_ID')) {
      throw new ServiceUnavailableException({
        code: 'GOOGLE_AUTH_UNCONFIGURED',
        message: 'Google OAuth client ID is not configured yet.',
      });
    }

    try {
      const ticket = await this.oauthClient.verifyIdToken({
        idToken,
        audience: clientId,
      });
      const payload = ticket.getPayload();
      if (!payload) {
        throw new UnauthorizedException({
          code: 'INVALID_GOOGLE_TOKEN',
          message: 'Google token payload missing.',
        });
      }

      const validIssuer =
        payload.iss === 'https://accounts.google.com' ||
        payload.iss === 'accounts.google.com';

      if (!validIssuer || !payload.sub || !payload.email || payload.email_verified !== true) {
        throw new UnauthorizedException({
          code: 'INVALID_GOOGLE_TOKEN',
          message: 'Google account email must be verified with valid issuer claims.',
        });
      }

      return {
        subject: payload.sub,
        email: payload.email.toLowerCase(),
        emailVerified: true,
        name: payload.name ?? null,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException || error instanceof ServiceUnavailableException) {
        throw error;
      }
      throw new UnauthorizedException({
        code: 'INVALID_GOOGLE_TOKEN',
        message: 'Unable to verify Google identity token.',
      });
    }
  }
}
