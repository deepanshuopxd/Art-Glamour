import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ShopCatalogClient } from '@/components/storefront/ShopCatalogClient';
import { Badge } from '@/components/ui';
import type { ProductAvailability } from '@/data/catalog';
import {
  fetchLiveCatalogCategories,
  fetchLiveCatalogProducts,
} from '@/lib/catalogApi';
import type { CatalogSortOption } from '@/lib/catalogQuery';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Shop Handmade Resin Art — Art Glamour',
  description:
    'Browse handmade resin jewellery, varmala preservation frames, custom nameplates, engagement ring platters, and pooja thalis with live studio pricing.',
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [resolved, products, categories] = await Promise.all([
    searchParams,
    fetchLiveCatalogProducts(),
    fetchLiveCatalogCategories(),
  ]);

  const rawSort = firstParam(resolved.sort);
  const sort: CatalogSortOption =
    rawSort === 'price-asc' || rawSort === 'price-desc' || rawSort === 'newest'
      ? rawSort
      : 'featured';

  const rawAvailability = firstParam(resolved.availability);
  const availability: 'ALL' | ProductAvailability =
    rawAvailability === 'READY_TO_SHIP' || rawAvailability === 'MADE_TO_ORDER'
      ? rawAvailability
      : 'ALL';

  const initialQuery = {
    category: firstParam(resolved.category) ?? 'all',
    search: firstParam(resolved.q) ?? '',
    sort,
    availability,
    maxPricePaise: Number(firstParam(resolved.maxPrice) ?? '0') || 0,
    page: Math.max(1, Number(firstParam(resolved.page) ?? '1') || 1),
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1">
        <section className="resin-pour-bg border-b border-border-warm py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Badge tone="orange">Studio Showcase &amp; Live INR Pricing</Badge>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
              Handmade Resin Art &amp; Custom Keepsakes
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Browse every handcrafted piece and current studio price. Tap{' '}
              <strong>Enquire on WhatsApp</strong> on any item to customize details and confirm your
              order directly with Art Glamour.
            </p>
          </div>
        </section>

        <ShopCatalogClient
          initialQuery={initialQuery}
          products={products}
          categories={categories}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
