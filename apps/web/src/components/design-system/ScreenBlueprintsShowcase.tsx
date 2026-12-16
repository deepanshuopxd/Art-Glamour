'use client';

import {
  CheckCircle2,
  Clock,
  Lock,
  MessageCircle,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { formatInrFromPaise, STUDIO_WHATSAPP_NUMBER } from '@art-glamour/shared';
import { Badge, Button, Card, Textarea, useToast } from '@/components/ui';

type BlueprintTab = 'catalogue' | 'auth' | 'tracking' | 'admin';

const tabs: Array<{ id: BlueprintTab; label: string }> = [
  { id: 'catalogue', label: 'Showcase & WhatsApp Enquiry' },
  { id: 'auth', label: 'Google-Only Sign-In' },
  { id: 'tracking', label: 'My Orders & Cancellation' },
  { id: 'admin', label: 'Private Owner Portal' },
];

export function ScreenBlueprintsShowcase() {
  const [activeTab, setActiveTab] = useState<BlueprintTab>('catalogue');
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSubmitted, setCancelSubmitted] = useState(false);
  const { pushToast } = useToast();

  return (
    <section id="blueprints" className="space-y-8">
      <div>
        <Badge tone="orange">03 · Responsive Workflow Blueprints</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
          Interactive Workflow Showcase (Customer &amp; Owner)
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-ink-secondary">
          Product showcasing with owner-updated INR pricing, WhatsApp ordering, Google-only
          customer sign-in, manual owner order creation, and request-only cancellations.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Screen Blueprint Tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-resin-orange text-white shadow-warm'
                : 'border border-border-warm bg-cream text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'catalogue' && (
        <Card tone="elevated" className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border-warm bg-cream">
              <Image
                src="/images/products/resin-shiva-home-nameplate.jpg"
                alt="Shivalaya Ivory and Gold Resin Home Nameplate"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gold">Made to Order</Badge>
                <Badge tone="orange">WhatsApp Customizable</Badge>
              </div>
              <h3 className="font-display text-3xl font-semibold text-ink-primary">
                Shivalaya Ivory &amp; Mirror-Gold Home Nameplate
              </h3>
              <p className="font-mono text-2xl font-semibold text-resin-orange-text tabular-nums-inr">
                {formatInrFromPaise(389900)}
              </p>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Customers view live owner-managed prices and open a pre-filled WhatsApp enquiry (
                {STUDIO_WHATSAPP_NUMBER}) with their chosen product name.
              </p>
            </div>

            <Button size="lg" leftIcon={<MessageCircle className="h-4 w-4" />}>
              Enquire / Purchase on WhatsApp
            </Button>
          </div>
        </Card>
      )}

      {activeTab === 'auth' && (
        <Card tone="elevated" className="space-y-5 p-6 sm:p-8">
          <Badge tone="orange">Google OAuth Only</Badge>
          <h3 className="font-display text-2xl font-semibold">Sign in to View My Orders</h3>
          <p className="text-sm text-ink-secondary">
            Phone OTP is disabled. Customers sign in solely with their Google account to see orders
            manually linked to their Gmail address.
          </p>
          <Button variant="secondary" leftIcon={<UserCheck className="h-4 w-4" />}>
            Continue with Google Account
          </Button>
        </Card>
      )}

      {activeTab === 'tracking' && (
        <div id="cancellation-blueprint" className="grid gap-6 lg:grid-cols-12">
          <Card tone="elevated" className="space-y-6 p-6 lg:col-span-7">
            <Badge tone="orange">My Orders Timeline</Badge>
            <h3 className="font-display text-2xl font-semibold">Order #AG-WA-2026-001</h3>
            <ol className="space-y-3 border-l-2 border-resin-orange/35 pl-5">
              {[
                { label: 'Order Confirmed on WhatsApp', done: true, icon: CheckCircle2 },
                { label: 'Handcrafting in Studio', done: true, icon: Clock },
                { label: 'Ready for Dispatch', done: false, icon: PackageCheck },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <li key={step.label} className="flex items-center gap-3 text-sm">
                    <Icon className="h-4 w-4 text-resin-orange-text" />
                    <span className="font-medium text-ink-primary">{step.label}</span>
                  </li>
                );
              })}
            </ol>
          </Card>

          <Card tone="apricot" className="space-y-4 p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-resin-orange-text">
              <ShieldAlert className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Request-Only Cancellation
              </span>
            </div>
            <h3 className="font-display text-2xl font-semibold">Request Cancellation</h3>
            {cancelSubmitted ? (
              <div className="rounded-2xl border border-status-warning/30 bg-status-warning-bg p-4 text-xs">
                <p className="font-semibold text-status-warning">Pending Owner Review</p>
                <p className="mt-1 text-ink-secondary">Reason: {cancelReason}</p>
              </div>
            ) : (
              <>
                <Textarea
                  id="bp-cancel-reason"
                  label="Cancellation Reason"
                  placeholder="Share reason for owner review..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
                <Button
                  variant="outline"
                  disabled={cancelReason.trim().length < 5}
                  onClick={() => {
                    setCancelSubmitted(true);
                    pushToast({ tone: 'info', title: 'Cancellation request preview submitted' });
                  }}
                >
                  Submit Cancellation Request
                </Button>
              </>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'admin' && (
        <div id="admin-blueprint" className="grid gap-6 lg:grid-cols-2">
          <Card tone="cream" className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">Two-Gmail Owner Portal</h3>
              <Lock className="h-4 w-4 text-resin-orange-text" />
            </div>
            <p className="text-xs text-ink-secondary">
              Hidden from customer pages; only the two Gmail addresses configured in `ADMIN_ALLOWED_EMAILS`
              can sign in to manage products, demand-based prices, manual WhatsApp orders, and
              cancellations.
            </p>
          </Card>
          <Card tone="elevated" className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">Manual Orders &amp; Decisions</h3>
              <ShieldCheck className="h-4 w-4 text-resin-orange-text" />
            </div>
            <p className="text-xs text-ink-secondary">
              Enter a unique Order ID, Customer Gmail, product details, and agreed INR price; approve or
              reject customer cancellation requests from the queue.
            </p>
          </Card>
        </div>
      )}
    </section>
  );
}
