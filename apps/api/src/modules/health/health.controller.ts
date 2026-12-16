import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { SupabaseStorageService } from '../storage/supabase-storage.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly storage: SupabaseStorageService,
  ) {}

  @Get()
  async getHealth() {
    const database = await this.prisma.checkHealth();
    return {
      status: 'ok',
      service: 'art-glamour-api',
      currency: this.config.get<string>('CURRENCY_CODE', 'INR'),
      showcaseMode: 'whatsapp',
      whatsappNumber: '7060821370',
      database,
      storageProvider: this.config.get<string>('STORAGE_PROVIDER', 'local'),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('supabase')
  async getSupabaseHealth() {
    const [dbInspection, storageStatus] = await Promise.all([
      this.prisma.inspectPublicTables(),
      this.storage.checkStorageStatus(),
    ]);

    return {
      status: 'ok',
      database: {
        configured: dbInspection.configured,
        connected: dbInspection.connected,
        publicTableCount: dbInspection.tables.length,
      },
      storage: storageStatus,
      timestamp: new Date().toISOString(),
    };
  }
}
