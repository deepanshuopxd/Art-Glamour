import { MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { STUDIO_ADDRESS } from '@art-glamour/shared';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { StudioWhatsAppAction } from '@/components/storefront/StudioWhatsAppAction';
import { Badge, BrandLogo, Button, Card } from '@/components/ui';
import { STORY_CHAPTERS } from '@/data/studioShowcase';

export const metadata = {
  title: 'Our Craft Story & Haldwani Studio — Art Glamour',
  description:
    'Discover how Art Glamour preserves cherished wedding garlands, flowers, and sacred moments in handmade resin in Haldwani, Uttarakhand.',
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1">
        <section className="resin-pour-bg border-b border-border-warm py-14">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <Badge tone="gold">About Art Glamour</Badge>
              <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
                Crafting Memories in Resin—One Patient Pour at a Time
              </h1>
              <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                Art Glamour was born from the belief that once-in-a-lifetime garlands, celebratory
                roses, and sacred family blessings deserve more than a fleeting photo. Each piece is
                composed, poured, cured, and finished by hand in warm cream, translucent amber, and
                gold leaf.
              </p>

              <Card tone="cream" className="mt-6 flex items-start gap-3 p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-resin-orange-text" />
                <div className="text-sm text-ink-secondary">
                  <p className="font-semibold text-ink-primary">Visit / Send Flowers to Our Studio</p>
                  <p className="mt-0.5">{STUDIO_ADDRESS}</p>
                </div>
              </Card>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/shop">
                  <Button size="lg">Explore Collection &amp; Prices</Button>
                </Link>
                <StudioWhatsAppAction variant="secondary" size="lg" showNumberTag />
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <Card tone="cream" className="flex flex-col items-center p-8 text-center">
                <BrandLogo size="lg" showWordmark={false} />
                <p className="mt-4 font-display text-2xl font-semibold">Art Glamour Studio</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-resin-orange-text">
                  Haldwani, Uttarakhand
                </p>
                <div className="mt-6 grid w-full grid-cols-2 gap-3">
                  <div className="relative aspect-square overflow-hidden rounded-xl border border-border-warm">
                    <Image
                      src="/images/products/resin-floral-earrings.jpg"
                      alt="Botanical resin earrings"
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                  </div>
                  <div className="relative aspect-square overflow-hidden rounded-xl border border-border-warm">
                    <Image
                      src="/images/products/resin-desk-nameplate-floral.jpg"
                      alt="Floral cream desk nameplate"
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {STORY_CHAPTERS.map((chapter) => (
              <Card key={chapter.step} tone="elevated" className="p-6">
                <span className="font-mono text-sm font-semibold text-resin-orange-text">
                  STEP {chapter.step}
                </span>
                <h2 className="mt-3 font-display text-2xl font-semibold">{chapter.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {chapter.description}
                </p>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
