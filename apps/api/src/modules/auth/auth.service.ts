import {
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Prisma } from '@prisma/client';
import { parseAllowedAdminEmails } from '../../config/env.schema';
import { assertDatabaseConfigured } from '../../prisma/prisma.helpers';
import { PrismaService } from '../../prisma/prisma.service';
import { generateOpaqueToken, hashToken } from './auth.crypto';
import type { SanitizedAuthUserDto } from './auth.dto';
import { GoogleTokenVerifierService } from './providers/google-verifier.service';

export interface RequestMetadata {
  ipAddress?: string;
  userAgent?: string;
}

type UserWithIdentities = Prisma.UserGetPayload<{
  include: { identities: { select: { provider: true; providerSubject: true } } };
}>;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly googleVerifier: GoogleTokenVerifierService,
  ) {}

  getAllowedAdminEmails(): string[] {
    const raw = this.config.get<string>('ADMIN_ALLOWED_EMAILS');
    return parseAllowedAdminEmails(raw).slice(0, 2);
  }

  isAllowedAdminEmail(email: string): boolean {
    const normalized = email.trim().toLowerCase();
    return this.getAllowedAdminEmails().includes(normalized);
  }

  toSanitizedUser(user: UserWithIdentities): SanitizedAuthUserDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      providers: user.identities.map((id) => id.provider),
    };
  }

  private async upsertGoogleUser(
    googleProfile: { subject: string; email: string; name: string | null },
    roleOnGrant: 'CUSTOMER' | 'ADMIN' | null,
    meta: RequestMetadata,
    auditAction: string,
  ): Promise<UserWithIdentities> {
    const normalizedEmail = googleProfile.email.toLowerCase();

    const existingIdentity = await this.prisma.userIdentity.findUnique({
      where: {
        provider_providerSubject: {
          provider: 'GOOGLE',
          providerSubject: googleProfile.subject,
        },
      },
      include: {
        user: {
          include: {
            identities: { select: { provider: true, providerSubject: true } },
          },
        },
      },
    });

    let targetUser: UserWithIdentities;

    if (existingIdentity) {
      if (!existingIdentity.user.isActive || existingIdentity.user.deletedAt) {
        throw new UnauthorizedException({
          code: 'ACCOUNT_DISABLED',
          message: 'This account is inactive.',
        });
      }
      if (roleOnGrant === 'ADMIN' && existingIdentity.user.role === 'CUSTOMER') {
        targetUser = await this.prisma.user.update({
          where: { id: existingIdentity.user.id },
          data: { role: 'ADMIN' },
          include: {
            identities: { select: { provider: true, providerSubject: true } },
          },
        });
      } else {
        targetUser = existingIdentity.user;
      }
    } else {
      const existingByEmail = await this.prisma.user.findFirst({
        where: { email: normalizedEmail, deletedAt: null },
        include: {
          identities: { select: { provider: true, providerSubject: true } },
        },
      });

      if (existingByEmail) {
        if (!existingByEmail.isActive || existingByEmail.deletedAt) {
          throw new UnauthorizedException({
            code: 'ACCOUNT_DISABLED',
            message: 'This account is inactive.',
          });
        }
        await this.prisma.userIdentity.create({
          data: {
            userId: existingByEmail.id,
            provider: 'GOOGLE',
            providerSubject: googleProfile.subject,
            email: normalizedEmail,
          },
        });
        if (roleOnGrant === 'ADMIN' && existingByEmail.role === 'CUSTOMER') {
          targetUser = await this.prisma.user.update({
            where: { id: existingByEmail.id },
            data: { role: 'ADMIN' },
            include: {
              identities: { select: { provider: true, providerSubject: true } },
            },
          });
        } else {
          targetUser = await this.prisma.user.findUniqueOrThrow({
            where: { id: existingByEmail.id },
            include: {
              identities: { select: { provider: true, providerSubject: true } },
            },
          });
        }
      } else {
        targetUser = await this.prisma.user.create({
          data: {
            email: normalizedEmail,
            name: googleProfile.name,
            role: roleOnGrant ?? 'CUSTOMER',
            identities: {
              create: {
                provider: 'GOOGLE',
                providerSubject: googleProfile.subject,
                email: normalizedEmail,
              },
            },
          },
          include: {
            identities: { select: { provider: true, providerSubject: true } },
          },
        });
      }
    }

    // Batch execution avoids multi-roundtrip interactive transaction timeouts on PgBouncer.
    await this.prisma.$transaction([
      // Link any manually created WhatsApp orders assigned to this verified Gmail address
      this.prisma.order.updateMany({
        where: {
          customerEmail: normalizedEmail,
          userId: null,
        },
        data: { userId: targetUser.id },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: targetUser.id,
          actorRole: targetUser.role,
          action: auditAction,
          resourceType: 'User',
          resourceId: targetUser.id,
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    return targetUser;
  }

  private async createSessionForUser(
    user: UserWithIdentities,
    ttlHours: number,
    meta: RequestMetadata,
  ) {
    const sessionToken = generateOpaqueToken(32);
    const tokenHash = hashToken(sessionToken);
    const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000);

    await this.prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });

    return {
      sessionToken,
      maxAgeMs: ttlHours * 3600 * 1000,
      user: this.toSanitizedUser(user),
    };
  }

  async loginCustomerWithGoogle(idToken: string, meta: RequestMetadata) {
    assertDatabaseConfigured(this.prisma);
    const googleProfile = await this.googleVerifier.verifyIdToken(idToken);
    const user = await this.upsertGoogleUser(
      googleProfile,
      'CUSTOMER',
      meta,
      'AUTH_CUSTOMER_GOOGLE_LOGIN',
    );
    const ttlHours = this.config.get<number>('SESSION_TTL_HOURS', 168);
    return this.createSessionForUser(user, ttlHours, meta);
  }

  async loginAdminWithGoogle(idToken: string, meta: RequestMetadata) {
    assertDatabaseConfigured(this.prisma);
    const allowedAdmins = this.getAllowedAdminEmails();
    if (allowedAdmins.length === 0) {
      throw new ServiceUnavailableException({
        code: 'ADMIN_ALLOWLIST_UNCONFIGURED',
        message: 'Authorized admin Gmail accounts are not configured in ADMIN_ALLOWED_EMAILS.',
      });
    }

    const googleProfile = await this.googleVerifier.verifyIdToken(idToken);
    const email = googleProfile.email.toLowerCase();

    if (!allowedAdmins.includes(email)) {
      await this.prisma.auditLog.create({
        data: {
          actorUserId: null,
          actorRole: 'CUSTOMER',
          action: 'ADMIN_LOGIN_DENIED',
          resourceType: 'AdminAuth',
          resourceId: email,
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      });
      throw new ForbiddenException({
        code: 'ADMIN_ACCESS_DENIED',
        message: 'Only the two authorized Art Glamour Gmail accounts may access the Admin Dashboard.',
      });
    }

    const user = await this.upsertGoogleUser(
      googleProfile,
      'ADMIN',
      meta,
      'AUTH_ADMIN_GOOGLE_LOGIN',
    );
    const ttlHours = this.config.get<number>('ADMIN_SESSION_TTL_HOURS', 12);
    return this.createSessionForUser(user, ttlHours, meta);
  }

  async validateSessionToken(rawToken: string): Promise<{
    sessionId: string;
    user: SanitizedAuthUserDto;
  } | null> {
    if (!this.prisma.isConfigured || !rawToken) {
      return null;
    }

    const tokenHash = hashToken(rawToken);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            identities: { select: { provider: true, providerSubject: true } },
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt.getTime() <= Date.now() ||
      !session.user.isActive ||
      session.user.deletedAt !== null
    ) {
      return null;
    }

    return {
      sessionId: session.id,
      user: this.toSanitizedUser(session.user),
    };
  }

  async revokeSession(sessionId: string): Promise<void> {
    if (!this.prisma.isConfigured || !sessionId) {
      return;
    }

    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
