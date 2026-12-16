import { ServiceUnavailableException } from '@nestjs/common';
import type { PrismaService } from './prisma.service';

export function assertDatabaseConfigured(prisma: PrismaService): void {
  if (!prisma.isConfigured) {
    throw new ServiceUnavailableException({
      code: 'DATABASE_NOT_CONFIGURED',
      message: 'Database connection is not configured yet.',
    });
  }
}
