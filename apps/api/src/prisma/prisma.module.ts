import { Global, Module } from '@nestjs/common';
import { CatalogCacheService } from './catalog-cache.service';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService, CatalogCacheService],
  exports: [PrismaService, CatalogCacheService],
})
export class PrismaModule {}
