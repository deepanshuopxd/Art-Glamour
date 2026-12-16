import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private connected = false;

  get isConfigured(): boolean {
    const url = process.env.DATABASE_URL?.trim() ?? '';
    return (
      url.length > 0 &&
      !url.includes('CHANGE_ME_PROJECT_REF') &&
      !url.includes('CHANGE_ME_DB_PASSWORD') &&
      !url.includes('[YOUR-DATABASE-PASSWORD]')
    );
  }

  async onModuleInit(): Promise<void> {
    if (!this.isConfigured) {
      this.logger.warn(
        'DATABASE_URL is not configured yet (Supabase credentials pending). Skipping automatic DB connection.',
      );
      return;
    }

    try {
      await this.$connect();
      this.connected = true;
      this.logger.log('Connected to PostgreSQL via Prisma.');
    } catch (error) {
      this.connected = false;
      this.logger.error(
        'Database connection failed during startup. Health probe will report disconnected.',
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.connected) {
      await this.$disconnect();
    }
  }

  async checkHealth(): Promise<{ configured: boolean; connected: boolean }> {
    if (!this.isConfigured) {
      return { configured: false, connected: false };
    }
    try {
      await this.$queryRaw`SELECT 1`;
      this.connected = true;
      return { configured: true, connected: true };
    } catch {
      this.connected = false;
      return { configured: true, connected: false };
    }
  }

  async inspectPublicTables(): Promise<{
    configured: boolean;
    connected: boolean;
    tables: string[];
  }> {
    const health = await this.checkHealth();
    if (!health.connected) {
      return { ...health, tables: [] };
    }

    try {
      const rows = await this.$queryRaw<Array<{ tablename: string }>>`
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
        ORDER BY tablename ASC
      `;
      return {
        configured: true,
        connected: true,
        tables: rows.map((row) => row.tablename),
      };
    } catch {
      return { configured: true, connected: false, tables: [] };
    }
  }
}
