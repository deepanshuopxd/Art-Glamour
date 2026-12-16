import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ProductDetailClient } from '@/components/storefront/ProductDetailClient';
import { fetchLiveProductDetail } from '@/lib/catalogApi';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await fetchLiveProductDetail(slug);
  if (!resolved) {
    return { title: 'Piece Not Found — Art Glamour' };
  }
  return {
    title: `${resolved.product.title} — Art Glamour`,
    description: resolved.product.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolved = await fetchLiveProductDetail(slug);
  if (!resolved) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1">
        <ProductDetailClient
          product={resolved.product}
          relatedProducts={resolved.relatedProducts}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
