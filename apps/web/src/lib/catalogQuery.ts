import type { CatalogProduct, ProductAvailability } from '../data/catalog.ts';

export type CatalogSortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export interface CatalogQueryParams {
  search?: string;
  category?: string;
  availability?: 'ALL' | ProductAvailability;
  maxPricePaise?: number;
  sort?: CatalogSortOption;
  page?: number;
  pageSize?: number;
}

export interface CatalogQueryResult {
  items: CatalogProduct[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export function filterAndSortProducts(
  products: CatalogProduct[],
  params: CatalogQueryParams,
): CatalogQueryResult {
  const normalizedSearch = (params.search ?? '').trim().toLowerCase();
  const category = params.category && params.category !== 'all' ? params.category : null;
  const availability =
    params.availability && params.availability !== 'ALL' ? params.availability : null;
  const maxPricePaise =
    typeof params.maxPricePaise === 'number' && params.maxPricePaise > 0
      ? params.maxPricePaise
      : null;

  const filtered = products.filter((item) => {
    if (category && item.categorySlug !== category) return false;
    if (availability && item.availability !== availability) return false;
    if (maxPricePaise !== null && item.basePricePaise > maxPricePaise) return false;

    if (normalizedSearch.length > 0) {
      const haystack = [
        item.title,
        item.categoryName,
        item.shortDescription,
        ...item.highlights,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }
    return true;
  });

  const sort = params.sort ?? 'featured';
  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.basePricePaise - b.basePricePaise;
      case 'price-desc':
        return b.basePricePaise - a.basePricePaise;
      case 'newest':
        return b.releaseOrder - a.releaseOrder;
      case 'featured':
      default:
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        if (a.isBestSeller !== b.isBestSeller) return a.isBestSeller ? -1 : 1;
        return a.releaseOrder - b.releaseOrder;
    }
  });

  const pageSize = Math.max(1, params.pageSize ?? 6);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  return {
    items: sorted.slice(startIndex, startIndex + pageSize),
    totalItems,
    totalPages,
    currentPage,
    pageSize,
  };
}
