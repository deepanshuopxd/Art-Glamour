'use client';

import { LogIn, MapPin, MessageCircle, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  STUDIO_ADDRESS,
  STUDIO_WHATSAPP_NUMBER,
  STUDIO_WHATSAPP_URL,
} from '@art-glamour/shared';
import { BrandLogo, Button } from '@/components/ui';
import { useStorefront } from '@/lib/storefrontContext';

export function SiteFooter() {
  const pathname = usePathname();
  const { customerUser } = useStorefront();
  const isLanding = pathname === '/';
  return (
    <footer className="border-t border-border-warm bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandLogo size="md" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-secondary">
              Handcrafted resin heirlooms, wedding varmala preservation, custom nameplates, and
              botanical jewellery poured in warm amber, ivory, and champagne gold tones.
            </p>
            <div className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-ink-secondary">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-resin-orange-text" />
              <span>{STUDIO_ADDRESS}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4 text-resin-orange-text" />
                WhatsApp Studio ({STUDIO_WHATSAPP_NUMBER})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-resin-orange-text" />
                Owner-Confirmed Orders
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-resin-orange-text" />
                Custom Keepsakes
              </span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-semibold text-ink-primary">Collections</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/shop?category=varmala-preservation" className="hover:text-resin-orange-text">
                  Varmala Preservation
                </Link>
              </li>
              <li>
                <Link href="/shop?category=nameplates" className="hover:text-resin-orange-text">
                  Resin Nameplates
                </Link>
              </li>
              <li>
                <Link href="/shop?category=jewellery" className="hover:text-resin-orange-text">
                  Jewellery &amp; Bangles
                </Link>
              </li>
              <li>
                <Link href="/shop?category=platters-thalis" className="hover:text-resin-orange-text">
                  Ring Platters &amp; Thalis
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-semibold text-ink-primary">Customer Care</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/account" className="hover:text-resin-orange-text">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-resin-orange-text">
                  Customer Sign In
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-resin-orange-text">
                  Our Craft Story
                </Link>
              </li>
              <li>
                <Link href="/custom-orders" className="hover:text-resin-orange-text">
                  Custom Enquiries
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-resin-orange-text">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/policies" className="hover:text-resin-orange-text">
                  Order &amp; Cancellation
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-semibold text-ink-primary">
              {isLanding || !customerUser ? 'Studio Contact' : 'Order via WhatsApp'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              {isLanding
                ? 'Studio WhatsApp queries and personalized pricing open after you sign in with Google and browse the showcase.'
                : customerUser
                  ? 'Discuss customization, delivery timelines, and final pricing directly with the owner on WhatsApp.'
                  : 'Sign in with your Google account to unlock direct WhatsApp product queries and view your orders.'}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
              <Phone className="h-3.5 w-3.5 text-resin-orange-text" />
              <span>+91 {STUDIO_WHATSAPP_NUMBER}</span>
            </div>
            <div className="mt-4">
              {!isLanding && customerUser ? (
                <a
                  href={STUDIO_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block w-full"
                >
                  <Button
                    size="sm"
                    className="w-full"
                    leftIcon={<MessageCircle className="h-4 w-4" />}
                  >
                    Chat on WhatsApp · {STUDIO_WHATSAPP_NUMBER}
                  </Button>
                </a>
              ) : (
                <Link href={customerUser ? '/shop' : '/login'} className="inline-block w-full">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    leftIcon={<LogIn className="h-4 w-4" />}
                  >
                    {customerUser ? 'Explore Shop to Enquire' : 'Sign In for WhatsApp Query'}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-warm pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Art Glamour Studio · Haldwani, Uttarakhand.</p>
          <p>Handmade Resin Showcase &amp; Bespoke WhatsApp Studio</p>
        </div>
      </div>
    </footer>
  );
}
