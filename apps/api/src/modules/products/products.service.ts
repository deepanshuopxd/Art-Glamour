import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { assertDatabaseConfigured } from '../../prisma/prisma.helpers';
import { CatalogCacheService } from '../../prisma/catalog-cache.service';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  ProductListQueryDto,
  PublicProductDetailDto,
  PublicProductSummaryDto,
} from './products.dto';

type ProductSummaryRecord = Prisma.ProductGetPayload<{
  include: {
    category: { select: { slug: true; name: true } };
    media: {
      where: { isPrimary: true };
      take: 1;
      select: { url: true };
    };
  };
}>;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalogCache: CatalogCacheService,
  ) {}

  private toSummaryDto(row: ProductSummaryRecord): PublicProductSummaryDto {
    return {
      id: row.id,
      slug: row.slug,
      sku: row.sku,
      title: row.title,
      categorySlug: row.category.slug,
      categoryName: row.category.name,
      primaryImageUrl: row.media[0]?.url ?? null,
      basePricePaise: row.basePricePaise,
      availability: row.availability,
      customizable: row.customizable,
      isFeatured: row.isFeatured,
      isBestSeller: row.isBestSeller,
      isNewArrival: row.isNewArrival,
      craftWindow: row.craftWindow,
      shortDescription: row.shortDescription,
    };
  }

  async findAll(query: ProductListQueryDto) {
    assertDatabaseConfigured(this.prisma);

    const cacheKey = `products:list:${JSON.stringify(query)}`;
    const cached = this.catalogCache.get<{
      items: PublicProductSummaryDto[];
      meta: { page: number; limit: number; total: number; totalPages: number };
    }>(cacheKey);
    if (cached) return cached;

    const where: Prisma.ProductWhereInput = {
      status: 'ACTIVE',
      deletedAt: null,
      ...(query.category ? { category: { slug: query.category, isActive: true, deletedAt: null } } : {}),
      ...(query.availability ? { availability: query.availability } : {}),
      ...(query.customizable !== undefined ? { customizable: query.customizable } : {}),
      ...(query.minPrice !== undefined || query.maxPrice !== undefined
        ? {
            basePricePaise: {
              ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
              ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
            },
          }
        : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { shortDescription: { contains: query.search, mode: 'insensitive' } },
              { category: { name: { contains: query.search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput[] =
      query.sort === 'price_asc'
        ? [{ basePricePaise: 'asc' }]
        : query.sort === 'price_desc'
          ? [{ basePricePaise: 'desc' }]
          : query.sort === 'newest'
            ? [{ releaseOrder: 'desc' }, { createdAt: 'desc' }]
            : [{ isFeatured: 'desc' }, { isBestSeller: 'desc' }, { releaseOrder: 'desc' }];

    const skip = (query.page - 1) * query.limit;

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: query.limit,
        include: {
          category: { select: { slug: true, name: true } },
          media: {
            where: { isPrimary: true },
            take: 1,
            select: { url: true },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    const result = {
      items: rows.map((row) => this.toSummaryDto(row)),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
    this.catalogCache.set(cacheKey, result);
    return result;
  }

  async findBySlug(slug: string): Promise<PublicProductDetailDto> {
    assertDatabaseConfigured(this.prisma);

    const cacheKey = `products:detail:${slug}`;
    const cached = this.catalogCache.get<PublicProductDetailDto>(cacheKey);
    if (cached) return cached;

    const row = await this.prisma.product.findFirst({
      where: { slug, status: 'ACTIVE', deletedAt: null },
      include: {
        category: { select: { slug: true, name: true } },
        media: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            type: true,
            url: true,
            thumbnailUrl: true,
            altText: true,
            isPrimary: true,
          },
        },
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
          include: {
            inventory: {
              select: {
                trackStock: true,
                quantityAvailable: true,
                reservedQuantity: true,
              },
            },
          },
        },
      },
    });

    if (!row) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: `Product "${slug}" was not found.`,
      });
    }

    const relatedRows = await this.prisma.product.findMany({
      where: {
        id: { not: row.id },
        status: 'ACTIVE',
        deletedAt: null,
      },
      orderBy: [{ categoryId: 'asc' }, { releaseOrder: 'desc' }],
      take: 4,
      include: {
        category: { select: { slug: true, name: true } },
        media: {
          where: { isPrimary: true },
          take: 1,
          select: { url: true },
        },
      },
    });

    const primaryImg = row.media.find((m) => m.isPrimary)?.url ?? row.media[0]?.url ?? null;

    const detail: PublicProductDetailDto = {
      id: row.id,
      slug: row.slug,
      sku: row.sku,
      title: row.title,
      categorySlug: row.category.slug,
      categoryName: row.category.name,
      primaryImageUrl: primaryImg,
      basePricePaise: row.basePricePaise,
      availability: row.availability,
      customizable: row.customizable,
      isFeatured: row.isFeatured,
      isBestSeller: row.isBestSeller,
      isNewArrival: row.isNewArrival,
      craftWindow: row.craftWindow,
      shortDescription: row.shortDescription,
      fullDescription: row.fullDescription,
      highlights: row.highlights,
      careInstructions: row.careInstructions,
      customizationSchema: row.customizationSchema,
      media: row.media,
      variants: row.variants.map((v) => {
        const inv = v.inventory;
        const inStock = !inv || !inv.trackStock || inv.quantityAvailable - inv.reservedQuantity > 0;
        return {
          id: v.id,
          sku: v.sku,
          label: v.label,
          priceDeltaPaise: v.priceDeltaPaise,
          inStock,
        };
      }),
      relatedProducts: relatedRows.map((item) => this.toSummaryDto(item)),
    };
    this.catalogCache.set(cacheKey, detail);
    return detail;
  }
}
