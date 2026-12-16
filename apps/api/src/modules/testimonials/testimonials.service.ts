import { Injectable } from '@nestjs/common';
import { assertDatabaseConfigured } from '../../prisma/prisma.helpers';
import { CatalogCacheService } from '../../prisma/catalog-cache.service';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TestimonialsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalogCache: CatalogCacheService,
  ) {}

  async findPublished() {
    assertDatabaseConfigured(this.prisma);

    const cacheKey = 'testimonials:published';
    const cached = this.catalogCache.get<{ items: unknown[] }>(cacheKey);
    if (cached) return cached;

    const rows = await this.prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        customerName: true,
        location: true,
        quote: true,
        mediaUrl: true,
        mediaType: true,
        rating: true,
        createdAt: true,
        product: {
          select: { slug: true, title: true },
        },
      },
    });

    const result = { items: rows };
    this.catalogCache.set(cacheKey, result);
    return result;
  }
}
