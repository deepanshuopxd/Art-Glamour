'use client';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ErrorState } from '@/components/ui';

export default function ShopError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-16">
        <div className="w-full">
          <ErrorState
            title="Could Not Load Catalogue"
            description="Something interrupted loading the Art Glamour collection. Please retry."
            onRetry={reset}
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
