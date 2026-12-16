'use client';

import {
  Check,
  ChevronRight,
  Clock,
  Heart,
  LogIn,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  buildWhatsAppEnquiryUrl,
  formatInrFromPaise,
  STUDIO_ADDRESS,
  STUDIO_WHATSAPP_NUMBER,
} from '@art-glamour/shared';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Badge, Button, Card, Input, Modal, Textarea, useToast } from '@/components/ui';
import type { CatalogProduct } from '@/data/catalog';
import { useStorefront } from '@/lib/storefrontContext';

interface ProductDetailClientProps {
  product: CatalogProduct;
  relatedProducts: CatalogProduct[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { isWishlisted, toggleWishlist, customerUser } = useStorefront();
  const { pushToast } = useToast();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? 'default',
  );
  const galleryImages = useMemo(() => {
    const raw = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
    return Array.from(new Set(raw.filter(Boolean)));
  }, [product.gallery, product.image]);
  const [selectedImage, setSelectedImage] = useState(galleryImages[0] ?? product.image);
  const [customNotes, setCustomNotes] = useState<Record<string, string>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPricePaise = product.basePricePaise + (activeVariant?.priceDeltaPaise ?? 0);
  const saved = isWishlisted(product.slug);

  const whatsappOrderUrl = useMemo(() => {
    const parts: string[] = [];
    if (activeVariant?.label) {
      parts.push(`Option: ${activeVariant.label}`);
    }
    parts.push(`Listed Price: ${formatInrFromPaise(unitPricePaise)}`);
    for (const field of product.customizationFields) {
      const value = customNotes[field.key]?.trim();
      if (value) {
        parts.push(`${field.label}: ${value}`);
      }
    }
    return buildWhatsAppEnquiryUrl(product.title, parts.join(' | '));
  }, [activeVariant?.label, customNotes, product.customizationFields, product.title, unitPricePaise]);

  const handleToggleWishlist = () => {
    const added = toggleWishlist(product.slug);
    pushToast({
      tone: added ? 'success' : 'info',
      title: added ? 'Saved to Wishlist' : 'Removed from Wishlist',
      description: product.title,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
        <Link href="/" className="hover:text-resin-orange-text">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-resin-orange-text">
          Shop &amp; Prices
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/shop?category=${product.categorySlug}`}
          className="hover:text-resin-orange-text"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-ink-primary">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Product Showcase Visual */}
        <div className="lg:col-span-6">
          <div className="sticky top-24 space-y-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border-warm bg-cream shadow-warm">
              <Image
                src={selectedImage}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 95vw, 48vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Enlarge studio photograph"
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-canvas/90 px-3.5 py-2 text-xs font-semibold text-ink-primary shadow-sm backdrop-blur hover:bg-cream"
              >
                <ZoomIn className="h-4 w-4 text-resin-orange-text" />
                Zoom View
              </button>
            </div>
            {galleryImages.length > 1 && (
              <div className="flex flex-wrap gap-2.5">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    aria-label={`View gallery photo ${idx + 1}`}
                    className={`relative h-20 w-20 overflow-hidden rounded-2xl border-2 transition-all ${
                      selectedImage === imgUrl
                        ? 'border-resin-orange shadow-warm'
                        : 'border-border-warm opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.title} angle ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Details & WhatsApp Purchase Flow */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="orange">{product.categoryName}</Badge>
              <Badge tone={product.availability === 'READY_TO_SHIP' ? 'success' : 'gold'}>
                {product.availability === 'READY_TO_SHIP' ? 'Ready to Dispatch' : 'Made to Order'}
              </Badge>
            </div>

            <h1 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-5xl">
              {product.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-3xl font-semibold text-resin-orange-text tabular-nums-inr">
                {formatInrFromPaise(unitPricePaise)}
              </span>
              <span className="text-xs text-ink-muted">
                Current studio price · Confirmed directly on WhatsApp
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
              {product.fullDescription}
            </p>
          </div>

          <div className="space-y-6">
            {/* Variant Selector */}
            {product.variants.length > 0 && (
              <div>
                <p className="mb-2.5 text-sm font-semibold text-ink-primary">
                  Select Size / Edition (Pre-fills your WhatsApp message)
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                          selected
                            ? 'border-resin-orange bg-resin-apricot/55 ring-1 ring-resin-orange'
                            : 'border-border-warm bg-surface hover:bg-cream'
                        }`}
                      >
                        <span className="text-sm font-medium text-ink-primary">
                          {variant.label}
                        </span>
                        <span className="font-mono text-xs font-semibold text-resin-orange-text">
                          {variant.priceDeltaPaise > 0
                            ? `+${formatInrFromPaise(variant.priceDeltaPaise)}`
                            : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Personalization Notes for WhatsApp Enquiry */}
            {product.customizationFields.length > 0 && (
              <Card tone="cream" className="space-y-4 p-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-resin-orange-text" />
                  <h2 className="font-display text-xl font-semibold text-ink-primary">
                    Optional Customization Notes for WhatsApp
                  </h2>
                </div>
                {product.customizationFields.map((field) =>
                  field.multiline ? (
                    <Textarea
                      key={field.key}
                      id={`custom-${field.key}`}
                      label={field.label}
                      placeholder={field.placeholder}
                      value={customNotes[field.key] ?? ''}
                      onChange={(e) =>
                        setCustomNotes((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                    />
                  ) : (
                    <Input
                      key={field.key}
                      id={`custom-${field.key}`}
                      label={field.label}
                      placeholder={field.placeholder}
                      value={customNotes[field.key] ?? ''}
                      onChange={(e) =>
                        setCustomNotes((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                    />
                  ),
                )}
              </Card>
            )}

            {/* Direct WhatsApp Enquiry & Wishlist CTA */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                {customerUser ? (
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button
                      size="lg"
                      className="w-full"
                      leftIcon={<MessageCircle className="h-4 w-4" />}
                    >
                      Purchase / Enquire on WhatsApp ({STUDIO_WHATSAPP_NUMBER})
                    </Button>
                  </a>
                ) : (
                  <Link href="/login" className="flex-1">
                    <Button
                      size="lg"
                      className="w-full"
                      leftIcon={<LogIn className="h-4 w-4" />}
                    >
                      Sign in with Google for WhatsApp Query
                    </Button>
                  </Link>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                  onClick={handleToggleWishlist}
                  className="px-4"
                >
                  <Heart className={`h-5 w-5 ${saved ? 'fill-current' : ''}`} />
                </Button>
              </div>
              {!customerUser && (
                <p className="text-xs text-ink-secondary">
                  Studio WhatsApp: <strong>+91 {STUDIO_WHATSAPP_NUMBER}</strong> · Sign in with Google
                  to open a direct pre-filled WhatsApp product query.
                </p>
              )}
            </div>
          </div>

          {/* WhatsApp Order Tracking & Studio Location */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card tone="outlined" className="p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <Clock className="h-4 w-4 text-resin-orange-text" />
                How Ordering Works
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {product.craftWindow}. Confirm your piece &amp; delivery timeline on WhatsApp, then
                view your owner-created order under{' '}
                <Link href="/account" className="font-semibold text-resin-orange-text underline">
                  My Orders
                </Link>
                .
              </p>
            </Card>

            <Card tone="outlined" className="p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <ShieldCheck className="h-4 w-4 text-resin-orange-text" />
                Studio Cancellation Rule
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Cancellations are request-only from your Google My Orders section and require owner
                approval.{' '}
                <Link href="/policies" className="font-semibold text-resin-orange-text underline">
                  Read Policies
                </Link>
              </p>
            </Card>
          </div>

          <Card tone="outlined" className="p-4">
            <div className="flex items-start gap-2.5 text-xs text-ink-secondary">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-resin-orange-text" />
              <div>
                <span className="font-semibold text-ink-primary">Art Glamour Studio Address:</span>{' '}
                {STUDIO_ADDRESS}
              </div>
            </div>
          </Card>

          {/* Craft Highlights & Care */}
          <Card tone="cream" className="grid gap-6 p-5 sm:grid-cols-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-primary">
                Craft Highlights
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs text-ink-secondary">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-resin-orange-text" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-primary">
                Resin Care Guide
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs text-ink-secondary">
                {product.careInstructions.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-resin-gold" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>

      {/* Related Creations */}
      <section className="mt-16 border-t border-border-warm pt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <Badge tone="gold">You May Also Love</Badge>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink-primary">
              Complementary Handmade Pieces
            </h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-resin-orange-text hover:underline">
            Explore All →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={product.title}
        subtitle={product.categoryName}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-cream">
          <Image
            src={selectedImage}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 90vw, 480px"
            className="object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
