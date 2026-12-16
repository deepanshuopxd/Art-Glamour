'use client';

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Badge, Button, Card, EmptyState, Select } from '@/components/ui';
import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  type CatalogCategory,
  type CatalogProduct,
  type ProductAvailability,
} from '@/data/catalog';
import {
  filterAndSortProducts,
  type CatalogQueryParams,
  type CatalogSortOption,
} from '@/lib/catalogQuery';

const PRICE_CEILING_OPTIONS = [
  { value: '0', label: 'Any Price (INR)' },
  { value: '150000', label: 'Under ₹1,500' },
  { value: '300000', label: 'Under ₹3,000' },
  { value: '500000', label: 'Under ₹5,000' },
  { value: '1000000', label: 'Under ₹10,000' },
];

interface ShopCatalogClientProps {
  initialQuery: Required<
    Pick<CatalogQueryParams, 'category' | 'search' | 'sort' | 'availability' | 'maxPricePaise' | 'page'>
  >;
  products?: CatalogProduct[];
  categories?: CatalogCategory[];
}

export function ShopCatalogClient({
  initialQuery,
  products = CATALOG_PRODUCTS,
  categories = CATALOG_CATEGORIES,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [category, setCategory] = useState(initialQuery.category);
  const [search, setSearch] = useState(initialQuery.search);
  const [sort, setSort] = useState<CatalogSortOption>(initialQuery.sort);
  const [availability, setAvailability] = useState<'ALL' | ProductAvailability>(
    initialQuery.availability,
  );
  const [maxPricePaise, setMaxPricePaise] = useState<number>(initialQuery.maxPricePaise);
  const [page, setPage] = useState<number>(initialQuery.page);

  const syncUrl = (nextState: {
    category: string;
    search: string;
    sort: CatalogSortOption;
    availability: 'ALL' | ProductAvailability;
    maxPricePaise: number;
    page: number;
  }) => {
    const params = new URLSearchParams();
    if (nextState.category !== 'all') params.set('category', nextState.category);
    if (nextState.search.trim()) params.set('q', nextState.search.trim());
    if (nextState.sort !== 'featured') params.set('sort', nextState.sort);
    if (nextState.availability !== 'ALL') params.set('availability', nextState.availability);
    if (nextState.maxPricePaise > 0) params.set('maxPrice', String(nextState.maxPricePaise));
    if (nextState.page > 1) params.set('page', String(nextState.page));
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false });
  };

  const applyUpdate = (
    partial: Partial<{
      category: string;
      search: string;
      sort: CatalogSortOption;
      availability: 'ALL' | ProductAvailability;
      maxPricePaise: number;
      page: number;
    }>,
  ) => {
    const nextState = {
      category: partial.category ?? category,
      search: partial.search ?? search,
      sort: partial.sort ?? sort,
      availability: partial.availability ?? availability,
      maxPricePaise: partial.maxPricePaise ?? maxPricePaise,
      page: partial.page ?? 1,
    };
    setCategory(nextState.category);
    setSearch(nextState.search);
    setSort(nextState.sort);
    setAvailability(nextState.availability);
    setMaxPricePaise(nextState.maxPricePaise);
    setPage(nextState.page);
    syncUrl(nextState);
  };

  const resetAllFilters = () => {
    applyUpdate({
      category: 'all',
      search: '',
      sort: 'featured',
      availability: 'ALL',
      maxPricePaise: 0,
      page: 1,
    });
  };

  const result = filterAndSortProducts(products, {
    category,
    search,
    sort,
    availability,
    maxPricePaise,
    page,
    pageSize: 6,
  });

  const activeFilterCount = [
    category !== 'all',
    search.trim().length > 0,
    availability !== 'ALL',
    maxPricePaise > 0,
  ].filter(Boolean).length;

  const filterSidebar = (
    <div className="space-y-6">
      <div>
        <h3 className="font-display text-xl font-semibold text-ink-primary">Categories</h3>
        <div className="mt-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => applyUpdate({ category: 'all' })}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
              category === 'all'
                ? 'bg-resin-orange font-semibold text-white'
                : 'text-ink-secondary hover:bg-cream'
            }`}
          >
            <span>All Handmade Works</span>
            <span className="font-mono text-xs">{products.length}</span>
          </button>

          {categories.map((cat) => {
            const count = products.filter((p) => p.categorySlug === cat.slug).length;
            const active = category === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => applyUpdate({ category: cat.slug })}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? 'bg-resin-orange font-semibold text-white'
                    : 'text-ink-secondary hover:bg-cream'
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                <span className="font-mono text-xs">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border-warm pt-5">
        <Select
          id="shop-availability"
          label="Availability"
          value={availability}
          onChange={(e) =>
            applyUpdate({ availability: e.target.value as 'ALL' | ProductAvailability })
          }
        >
          <option value="ALL">All Availability</option>
          <option value="READY_TO_SHIP">Ready to Ship (3–5 Days)</option>
          <option value="MADE_TO_ORDER">Made to Order / Custom</option>
        </Select>
      </div>

      <div className="border-t border-border-warm pt-5">
        <Select
          id="shop-max-price"
          label="Price Ceiling"
          value={String(maxPricePaise)}
          onChange={(e) => applyUpdate({ maxPricePaise: Number(e.target.value) || 0 })}
        >
          {PRICE_CEILING_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
      </div>

      {activeFilterCount > 0 && (
        <Button variant="secondary" size="sm" className="w-full" onClick={resetAllFilters}>
          Reset All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-4 border-b border-border-warm pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-1 items-center gap-2 sm:max-w-md"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => applyUpdate({ search: e.target.value })}
                placeholder="Search bangles, varmala, Shiva nameplate..."
                aria-label="Search product catalog"
                className="h-11 w-full rounded-xl border border-border-warm bg-surface pl-10 pr-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-resin-orange focus:outline-none focus:ring-2 focus:ring-resin-orange/20"
              />
            </div>
          </form>

          <Button
            variant="secondary"
            size="md"
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-secondary">
            Showing <span className="font-mono font-semibold text-ink-primary">{result.items.length}</span>{' '}
            of <span className="font-mono font-semibold text-ink-primary">{result.totalItems}</span>{' '}
            creations
          </p>

          <div className="w-48">
            <Select
              id="shop-sort"
              aria-label="Sort products"
              value={sort}
              onChange={(e) => applyUpdate({ sort: e.target.value as CatalogSortOption })}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Sort: Newest</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Filters */}
      {mobileFiltersOpen && (
        <Card tone="cream" className="mt-5 p-5 lg:hidden">
          <div className="mb-3 flex items-center justify-between">
            <Badge tone="orange">Filter Creations</Badge>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Close mobile filters"
              className="rounded-lg p-1.5 text-ink-primary hover:bg-cream-deep"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {filterSidebar}
        </Card>
      )}

      {/* Main Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <Card tone="cream" className="sticky top-28 p-5">
            {filterSidebar}
          </Card>
        </aside>

        <div className="lg:col-span-9">
          {result.items.length === 0 ? (
            <EmptyState
              title="No Pieces Match Those Filters"
              description={
                category === 'keychains-gifts' || category === 'home-decor'
                  ? 'We are actively adding handmade keychains and home decor photos to this collection. In the meantime, you can request a custom creation directly.'
                  : 'Try clearing a price ceiling or keyword search to explore all handmade resin art.'
              }
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button variant="secondary" onClick={resetAllFilters}>
                    Reset All Filters
                  </Button>
                  <Link href="/custom-orders">
                    <Button>Request Custom Piece</Button>
                  </Link>
                </div>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {result.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-between border-t border-border-warm pt-6">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={result.currentPage <= 1}
                    leftIcon={<ChevronLeft className="h-4 w-4" />}
                    onClick={() => applyUpdate({ page: result.currentPage - 1 })}
                  >
                    Previous
                  </Button>

                  <span className="font-mono text-xs font-medium text-ink-secondary">
                    Page {result.currentPage} of {result.totalPages}
                  </span>

                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={result.currentPage >= result.totalPages}
                    rightIcon={<ChevronRight className="h-4 w-4" />}
                    onClick={() => applyUpdate({ page: result.currentPage + 1 })}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
