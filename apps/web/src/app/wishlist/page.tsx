'use client';

import { Heart, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Badge, Button, EmptyState } from '@/components/ui';
import { CATALOG_PRODUCTS, type CatalogProduct } from '@/data/catalog';
import { fetchLiveCatalogProducts } from '@/lib/catalogApi';
import { useStorefront } from '@/lib/storefrontContext';

export default function WishlistPage() {
  const { wishlistSlugs } = useStorefront();
  const [catalog, setCatalog] = useState<CatalogProduct[]>(CATALOG_PRODUCTS);

  useEffect(() => {
    fetchLiveCatalogProducts().then(setCatalog).catch(() => {});
  }, []);

  const savedProducts = catalog.filter((p) => wishlistSlugs.includes(p.slug));

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1">
        <section className="resin-pour-bg border-b border-border-warm py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Badge tone="gold">Saved Keepsakes</Badge>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
              Your Wishlist ({savedProducts.length})
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
              Save your favourite handmade resin pieces here while comparing styles and enquiring on
              WhatsApp.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {savedProducts.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-5 w-5" />}
              title="No Saved Pieces Yet"
              description="Tap the heart icon on any varmala frame, nameplate, bangle set, or pooja thali to save it here."
              action={
                <Link href="/shop">
                  <Button leftIcon={<Sparkles className="h-4 w-4" />}>Browse Collection</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {savedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
