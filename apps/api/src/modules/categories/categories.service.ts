import { Injectable, NotFoundException } from '@nestjs/common';
import { assertDatabaseConfigured } from '../../prisma/prisma.helpers';
import { CatalogCacheService } from '../../prisma/catalog-cache.service';
import { PrismaService } from '../../prisma/prisma.service';

export interface CategoryDto {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  imageUrl: string | null;
  badgeLabel: string | null;
  sortOrder: number;
  productCount: number;
}

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalogCache: CatalogCacheService,
  ) {}

  async findAllActive(): Promise<CategoryDto[]> {
    assertDatabaseConfigured(this.prisma);

    const cacheKey = 'categories:active';
    const cached = this.catalogCache.get<CategoryDto[]>(cacheKey);
    if (cached) return cached;

    const rows = await this.prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            products: { where: { status: 'ACTIVE', deletedAt: null } },
          },
        },
      },
    });

    const items = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      tagline: row.tagline,
      description: row.description,
      imageUrl: row.imageUrl,
      badgeLabel: row.badgeLabel,
      sortOrder: row.sortOrder,
      productCount: row._count.products,
    }));
    this.catalogCache.set(cacheKey, items);
    return items;
  }

  async findBySlug(slug: string): Promise<CategoryDto> {
    assertDatabaseConfigured(this.prisma);

    const row = await this.prisma.category.findFirst({
      where: { slug, isActive: true, deletedAt: null },
      include: {
        _count: {
          select: {
            products: { where: { status: 'ACTIVE', deletedAt: null } },
          },
        },
      },
    });

    if (!row) {
      throw new NotFoundException({
        code: 'CATEGORY_NOT_FOUND',
        message: `Category "${slug}" was not found.`,
      });
    }

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      tagline: row.tagline,
      description: row.description,
      imageUrl: row.imageUrl,
      badgeLabel: row.badgeLabel,
      sortOrder: row.sortOrder,
      productCount: row._count.products,
    };
  }
}
