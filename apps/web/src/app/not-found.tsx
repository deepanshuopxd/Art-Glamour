import Link from 'next/link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Button, EmptyState } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-16">
        <div className="w-full">
          <EmptyState
            title="Page or Keepsake Not Found"
            description="The artwork or link you followed could not be located. Browse our full collection below."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/shop">
                  <Button>Browse Studio Shop</Button>
                </Link>
                <Link href="/">
                  <Button variant="secondary">Back to Home</Button>
                </Link>
              </div>
            }
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
