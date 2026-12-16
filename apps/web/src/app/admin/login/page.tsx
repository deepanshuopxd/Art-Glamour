'use client';

import { Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Badge, BrandLogo, Card } from '@/components/ui';
import { ThemeToggle } from '@/lib/themeContext';

export default function AdminLoginPage() {
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-border-warm bg-canvas/90 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <BrandLogo size="sm" />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-14">
        <Card tone="elevated" className="w-full max-w-md space-y-6 p-7 sm:p-9">
          <div className="text-center">
            <Badge tone="orange">Private Studio Portal</Badge>
            <h1 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
              Owner Admin Sign In
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Access is strictly limited to the two authorized Art Glamour owner Gmail accounts.
              All other Gmail accounts are automatically blocked.
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-status-danger/40 bg-status-danger-bg/60 p-3.5 text-center text-xs font-medium text-status-danger">
              {errorMsg}
            </div>
          )}

          <div className={`py-2 transition-opacity ${busy ? 'pointer-events-none opacity-60' : ''}`}>
            <GoogleSignInButton
              endpoint="/auth/admin/google"
              redirectTo="/admin"
              successTitle="Welcome to Art Glamour Studio Admin"
              onBusyChange={setBusy}
              onError={setErrorMsg}
            />
          </div>

          <div className="space-y-2 border-t border-border-warm pt-4 text-[11px] text-ink-muted">
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-resin-orange-text" />
              Separate admin cookie session &amp; backend allowlist verification
            </p>
            <p className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-resin-orange-text" />
              Manage products, demand pricing, studio orders &amp; cancellation decisions
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
}
