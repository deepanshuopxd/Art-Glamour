'use client';

import { Lock, PackageCheck, Phone, ShieldCheck, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { STUDIO_WHATSAPP_NUMBER } from '@art-glamour/shared';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Badge, Button, Card } from '@/components/ui';

export default function CustomerLoginPage() {
  const [busy, setBusy] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1 py-14">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge tone="orange">Customer Account · Google Sign-In</Badge>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
              Sign In to View My Orders
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
              You can browse all handmade products and prices without signing in. Sign in with the
              same Gmail address you shared on WhatsApp to view orders created for you by Art
              Glamour and submit cancellation requests.
            </p>
          </div>

          {statusError && (
            <Card
              tone="outlined"
              className="mt-6 border-status-danger/40 bg-status-danger-bg/50 p-4 text-center text-sm text-status-danger"
            >
              {statusError}
            </Card>
          )}

          <Card tone="elevated" className="mt-8 space-y-6 p-7 sm:p-9">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-resin-apricot text-resin-orange-text">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink-primary">
                  Continue with Google
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Only Google authentication is used for customer access. Your verified Gmail unlocks
                  your personal <strong>My Orders</strong> list.
                </p>
              </div>
            </div>

            <div className={`py-2 transition-opacity ${busy ? 'pointer-events-none opacity-60' : ''}`}>
              <GoogleSignInButton
                endpoint="/auth/google"
                redirectTo="/account"
                successTitle="Signed in to Art Glamour"
                onBusyChange={setBusy}
                onError={setStatusError}
              />
            </div>

            <div className="space-y-2.5 border-t border-border-warm pt-5 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-resin-orange-text" />
                <span>Orders confirmed over WhatsApp appear automatically under My Orders.</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-resin-orange-text" />
                <span>Cancellation requests are reviewed and approved by the studio owner.</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-resin-orange-text" />
                <span>Protected by server-verified HTTP-only cookie sessions.</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                <Phone className="h-3.5 w-3.5 text-resin-orange-text" />
                Studio WhatsApp Number: <strong>+91 {STUDIO_WHATSAPP_NUMBER}</strong>
              </span>
              <Link href="/shop">
                <Button variant="secondary" size="sm">
                  Browse Shop
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
