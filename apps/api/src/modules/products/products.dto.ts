import { z } from 'zod';

export const productListQuerySchema = z.object({
  category: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Invalid category slug')
    .optional(),
  search: z.string().trim().max(100).optional(),
  availability: z.enum(['READY_TO_SHIP', 'MADE_TO_ORDER']).optional(),
  customizable: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  sort: z
    .enum(['featured', 'price_asc', 'price_desc', 'newest'])
    .default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export type ProductListQueryDto = z.infer<typeof productListQuerySchema>;

export const productSlugParamSchema = z
  .string()
  .trim()
  .min(2)
  .max(140)
  .regex(/^[a-z0-9-]+$/, 'Invalid product slug');

export interface PublicProductSummaryDto {
  id: string;
  slug: string;
  sku: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  primaryImageUrl: string | null;
  basePricePaise: number;
  availability: string;
  customizable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  craftWindow: string;
  shortDescription: string;
}

export interface PublicProductDetailDto extends PublicProductSummaryDto {
  fullDescription: string;
  highlights: unknown;
  careInstructions: unknown;
  customizationSchema: unknown;
  media: Array<{
    id: string;
    type: string;
    url: string;
    thumbnailUrl: string | null;
    altText: string | null;
    isPrimary: boolean;
  }>;
  variants: Array<{
    id: string;
    sku: string;
    label: string;
    priceDeltaPaise: number;
    inStock: boolean;
  }>;
  relatedProducts: PublicProductSummaryDto[];
}
