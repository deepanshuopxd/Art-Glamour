import { cache } from 'react';
import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  type CatalogCategory,
  type CatalogProduct,
  type ProductCustomizationField,
} from '@/data/catalog';
import { API_BASE_URL } from './apiClient';

function resolveServerApiBaseUrl(): string {
  const raw =
    process.env.API_URL?.trim()
      ? `${process.env.API_URL.trim().replace(/\/+$/, '')}/api/v1`
      : API_BASE_URL;
  return raw.replace('://localhost:', '://127.0.0.1:');
}

interface ApiCategoryItem {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  imageUrl: string | null;
  badgeLabel: string | null;
  productCount: number;
}

interface ApiProductSummary {
  id: string;
  slug: string;
  sku: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  primaryImageUrl: string | null;
  basePricePaise: number;
  availability: 'READY_TO_SHIP' | 'MADE_TO_ORDER';
  customizable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  craftWindow: string;
  shortDescription: string;
}

interface ApiProductDetail extends ApiProductSummary {
  fullDescription: string;
  highlights: unknown;
  careInstructions: unknown;
  customizationSchema: unknown;
  media: Array<{ url: string }>;
  variants: Array<{
    id: string;
    sku: string;
    label: string;
    priceDeltaPaise: number;
    inStock: boolean;
  }>;
  relatedProducts: ApiProductSummary[];
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  return fallback;
}

function asCustomizationFields(value: unknown): ProductCustomizationField[] {
  if (Array.isArray(value)) {
    return value as ProductCustomizationField[];
  }
  return [];
}

export function mapApiSummaryToCatalogProduct(
  item: ApiProductSummary,
  index = 0,
): CatalogProduct {
  const staticMatch = CATALOG_PRODUCTS.find((p) => p.slug === item.slug);
  const image =
    item.primaryImageUrl ??
    staticMatch?.image ??
    '/images/products/resin-varmala-bridal-frame.jpg';

  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    categorySlug: item.categorySlug,
    categoryName: item.categoryName,
    basePricePaise: item.basePricePaise,
    availability: item.availability,
    customizable: item.customizable,
    isFeatured: item.isFeatured,
    isBestSeller: item.isBestSeller,
    isNewArrival: item.isNewArrival,
    releaseOrder: staticMatch?.releaseOrder ?? 100 - index,
    image,
    gallery: staticMatch?.gallery ?? [image],
    craftWindow: item.craftWindow,
    shortDescription: item.shortDescription,
    fullDescription: staticMatch?.fullDescription ?? item.shortDescription,
    highlights: staticMatch?.highlights ?? ['Handcrafted by Art Glamour Studio'],
    careInstructions: staticMatch?.careInstructions ?? [
      'Wipe gently with a soft dry microfiber cloth.',
    ],
    variants: staticMatch?.variants ?? [
      { id: 'standard', label: 'Standard Studio Edition', priceDeltaPaise: 0 },
    ],
    customizationFields: staticMatch?.customizationFields ?? [],
  };
}

export const fetchLiveCatalogCategories = cache(async (): Promise<CatalogCategory[]> => {
  try {
    const res = await fetch(`${resolveServerApiBaseUrl()}/categories`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return CATALOG_CATEGORIES;
    const data = (await res.json()) as { items?: ApiCategoryItem[] };
    if (!Array.isArray(data.items) || data.items.length === 0) {
      return CATALOG_CATEGORIES;
    }
    return data.items.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      tagline: cat.tagline ?? '',
      image: cat.imageUrl ?? '/images/products/resin-varmala-bridal-frame.jpg',
      badgeLabel: cat.badgeLabel ?? 'Resin Collection',
    }));
  } catch {
    return CATALOG_CATEGORIES;
  }
});

export const fetchLiveCatalogProducts = cache(async (): Promise<CatalogProduct[]> => {
  try {
    const res = await fetch(`${resolveServerApiBaseUrl()}/products?limit=48`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return CATALOG_PRODUCTS;
    const data = (await res.json()) as { items?: ApiProductSummary[] };
    if (!Array.isArray(data.items) || data.items.length === 0) {
      return CATALOG_PRODUCTS;
    }
    return data.items.map((item, idx) => mapApiSummaryToCatalogProduct(item, idx));
  } catch {
    return CATALOG_PRODUCTS;
  }
});

export const fetchLiveProductDetail = cache(async (slug: string): Promise<{
  product: CatalogProduct;
  relatedProducts: CatalogProduct[];
} | null> => {
  try {
    const res = await fetch(`${resolveServerApiBaseUrl()}/products/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      throw new Error('Fallback to local catalog snapshot');
    }
    const detail = (await res.json()) as ApiProductDetail;
    const staticMatch = CATALOG_PRODUCTS.find((p) => p.slug === detail.slug);
    const primaryImage =
      detail.primaryImageUrl ??
      staticMatch?.image ??
      '/images/products/resin-varmala-bridal-frame.jpg';
    const mediaUrls = (detail.media ?? []).map((m) => m.url).filter(Boolean);

    const product: CatalogProduct = {
      id: detail.id,
      slug: detail.slug,
      title: detail.title,
      categorySlug: detail.categorySlug,
      categoryName: detail.categoryName,
      basePricePaise: detail.basePricePaise,
      availability: detail.availability,
      customizable: detail.customizable,
      isFeatured: detail.isFeatured,
      isBestSeller: detail.isBestSeller,
      isNewArrival: detail.isNewArrival,
      releaseOrder: staticMatch?.releaseOrder ?? 50,
      image: primaryImage,
      gallery: mediaUrls.length > 0 ? mediaUrls : staticMatch?.gallery ?? [primaryImage],
      craftWindow: detail.craftWindow,
      shortDescription: detail.shortDescription,
      fullDescription: detail.fullDescription,
      highlights: asStringArray(detail.highlights, staticMatch?.highlights ?? []),
      careInstructions: asStringArray(
        detail.careInstructions,
        staticMatch?.careInstructions ?? [],
      ),
      variants:
        detail.variants && detail.variants.length > 0
          ? detail.variants.map((v) => ({
              id: v.id,
              label: v.label,
              priceDeltaPaise: v.priceDeltaPaise,
            }))
          : staticMatch?.variants ?? [
              { id: 'standard', label: 'Standard Studio Edition', priceDeltaPaise: 0 },
            ],
      customizationFields: asCustomizationFields(detail.customizationSchema).length
        ? asCustomizationFields(detail.customizationSchema)
        : staticMatch?.customizationFields ?? [],
    };

    return {
      product,
      relatedProducts: (detail.relatedProducts ?? []).map((rel, idx) =>
        mapApiSummaryToCatalogProduct(rel, idx),
      ),
    };
  } catch {
    const fallback = CATALOG_PRODUCTS.find((p) => p.slug === slug);
    if (!fallback) return null;
    return {
      product: fallback,
      relatedProducts: CATALOG_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4),
    };
  }
});
