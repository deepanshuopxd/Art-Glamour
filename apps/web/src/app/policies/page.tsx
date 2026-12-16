import { MapPin } from 'lucide-react';
import Link from 'next/link';
import { STUDIO_ADDRESS, STUDIO_WHATSAPP_NUMBER } from '@art-glamour/shared';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { StudioWhatsAppAction } from '@/components/storefront/StudioWhatsAppAction';
import { Badge, Button, Card } from '@/components/ui';

export const metadata = {
  title: 'Studio Policies — Art Glamour',
  description:
    'WhatsApp ordering workflow, owner-confirmed delivery timelines, My Orders tracking, and request-only cancellation policies.',
};

export default function PoliciesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1">
        <section className="resin-pour-bg border-b border-border-warm py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Badge tone="orange">Transparency &amp; Studio Care</Badge>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
              Art Glamour Studio Policies
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
              Clear rules designed to protect both your cherished keepsakes and honest handcrafted
              timelines.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8">
          <Card tone="elevated" className="space-y-3 p-6">
            <Badge tone="gold">01 · Direct WhatsApp Ordering</Badge>
            <h2 className="font-display text-2xl font-semibold">
              Browse Prices Here, Confirm on WhatsApp
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              All products on Art Glamour show our current studio prices in INR. Because every resin
              frame, nameplate, and keepsake involves custom sizing and floral care, orders are
              discussed and confirmed personally with the owner on WhatsApp (
              <strong>{STUDIO_WHATSAPP_NUMBER}</strong>) rather than through automated website checkout.
            </p>
          </Card>

          <Card tone="elevated" className="space-y-3 p-6">
            <Badge tone="orange">02 · My Orders &amp; Studio Timelines</Badge>
            <h2 className="font-display text-2xl font-semibold">Manual Order Tracking</h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Once your order is confirmed on WhatsApp, the business owner creates your order with a
              unique Order ID and links it to your Gmail address. Sign in with that same Gmail
              account under{' '}
              <Link href="/account" className="font-semibold text-resin-orange-text underline">
                My Orders
              </Link>{' '}
              to view live production status and delivery updates.
            </p>
          </Card>

          <Card tone="cream" className="space-y-3 p-6">
            <Badge tone="warning">03 · Request-Only Cancellation Policy</Badge>
            <h2 className="font-display text-2xl font-semibold">Owner Review Before Approval</h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Custom resin art begins irreversible floral drying and layered pouring soon after
              confirmation. Customers cannot directly cancel an order; instead, open{' '}
              <strong>My Orders</strong> and submit a <strong>Request Cancellation</strong> reason.
              Your order moves to Cancelled only if the owner approves your request.
            </p>
          </Card>

          <Card tone="cream" className="space-y-3 p-6">
            <Badge tone="success">04 · Studio Location &amp; Garlands Dispatch</Badge>
            <h2 className="font-display text-2xl font-semibold">Haldwani Atelier Address</h2>
            <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-secondary">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-resin-orange-text" />
              <span>{STUDIO_ADDRESS}</span>
            </p>
          </Card>
        </section>

        <div className="flex flex-wrap justify-center gap-3 pb-14 text-center">
          <Link href="/shop">
            <Button size="lg">Browse Shop &amp; Prices</Button>
          </Link>
          <StudioWhatsAppAction variant="secondary" size="lg" showNumberTag />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
