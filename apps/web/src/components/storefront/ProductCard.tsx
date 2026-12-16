'use client';

import { Heart, LogIn, MessageCircle, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { buildWhatsAppEnquiryUrl, formatInrFromPaise } from '@art-glamour/shared';
import { Badge, Button, Card, useToast } from '@/components/ui';
import type { CatalogProduct } from '@/data/catalog';
import { useStorefront } from '@/lib/storefrontContext';

interface ProductCardProps {
  product: CatalogProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { isWishlisted, toggleWishlist, customerUser } = useStorefront();
  const { pushToast } = useToast();
  const saved = isWishlisted(product.slug);
  const whatsappUrl = buildWhatsAppEnquiryUrl(
    product.title,
    `Listed price: ${formatInrFromPaise(product.basePricePaise)}`,
  );

  const handleToggleWishlist = () => {
    const added = toggleWishlist(product.slug);
    pushToast({
      tone: added ? 'success' : 'info',
      title: added ? 'Saved to Wishlist' : 'Removed from Wishlist',
      description: product.title,
    });
  };

  return (
    <Card
      tone="elevated"
      className="group flex h-full flex-col overflow-hidden p-3 transition-all hover:shadow-warm-lg"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-cream">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 23vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.customizable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-canvas/92 px-2.5 py-1 text-[11px] font-semibold text-resin-orange-text shadow-sm backdrop-blur">
              <Sparkles className="h-3 w-3" />
              Customizable
            </span>
          )}
          {product.availability === 'READY_TO_SHIP' && (
            <span className="rounded-full bg-status-success-bg/95 px-2.5 py-1 text-[11px] font-semibold text-status-success shadow-sm">
              Ready to Dispatch
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          aria-pressed={saved}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-colors ${
            saved
              ? 'border-resin-orange bg-resin-orange text-white'
              : 'border-border-warm bg-canvas/92 text-ink-primary hover:bg-resin-apricot hover:text-resin-orange-text'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-2 pt-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              {product.categoryName}
            </p>
            {product.isBestSeller && (
              <Badge tone="gold" className="px-2 py-0.5 text-[10px]">
                Best Seller
              </Badge>
            )}
          </div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink-primary transition-colors group-hover:text-resin-orange-text">
              {product.title}
            </h3>
          </Link>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-4 space-y-2.5 border-t border-border-warm pt-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                Studio Price
              </span>
              <span className="font-mono text-base font-semibold text-ink-primary tabular-nums-inr">
                {formatInrFromPaise(product.basePricePaise)}
              </span>
            </div>
            <Link href={`/products/${product.slug}`}>
              <Button size="sm" variant="outline">
                Details
              </Button>
            </Link>
          </div>
          {customerUser ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full"
            >
              <Button
                size="sm"
                className="w-full"
                leftIcon={<MessageCircle className="h-3.5 w-3.5" />}
              >
                Enquire on WhatsApp
              </Button>
            </a>
          ) : (
            <Link href="/login" className="block w-full">
              <Button
                size="sm"
                variant="secondary"
                className="w-full"
                leftIcon={<LogIn className="h-3.5 w-3.5" />}
              >
                Sign in for WhatsApp Query
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
