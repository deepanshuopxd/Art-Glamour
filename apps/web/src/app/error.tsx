'use client';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ErrorState } from '@/components/ui';

export default function RootError({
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
            title="Something Unexpected Happened"
            description="We could not render this view right now. Please try reloading."
            onRetry={reset}
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
