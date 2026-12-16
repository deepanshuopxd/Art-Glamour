'use client';

import {
  Heart,
  Menu,
  MessageCircle,
  Package,
  Search,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { STUDIO_WHATSAPP_NUMBER, STUDIO_WHATSAPP_URL } from '@art-glamour/shared';
import { BrandLogo, Button } from '@/components/ui';
import { useStorefront } from '@/lib/storefrontContext';
import { ThemeToggle } from '@/lib/themeContext';

const landingNavLinks = [
  { href: '/#story-chapters', label: 'The Story' },
  { href: '/#craft-exhibition', label: 'Works Made' },
  { href: '/#resin-alchemy', label: 'Resin Alchemy' },
  { href: '/about', label: 'Studio' },
  { href: '/custom-orders', label: 'Bespoke' },
];

const storeNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop & Prices' },
  { href: '/custom-orders', label: 'Custom Orders' },
  { href: '/account', label: 'My Orders' },
  { href: '/about', label: 'Our Story' },
  { href: '/policies', label: 'Policies' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { wishlistSlugs, customerUser } = useStorefront();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isLanding = pathname === '/';
  const links = isLanding ? landingNavLinks : storeNavLinks;

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-warm bg-canvas/90 backdrop-blur-md">
      {/* Studio Narrative Strip */}
      <div className="bg-cream-deep/75 px-4 py-1.5 text-center text-xs font-medium text-ink-primary">
        <span className="inline-flex flex-wrap items-center justify-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-resin-orange-text" />
          <span>
            Art Glamour Atelier · Handmade Resin Art, Varmala Preservation &amp; Custom Gifts (Haldwani)
          </span>
          <Link
            href={isLanding ? '/shop' : '/custom-orders'}
            className="font-semibold text-resin-orange-text underline underline-offset-4 hover:opacity-80"
          >
            {isLanding ? 'View Collection & Prices →' : 'Start a WhatsApp Custom Brief →'}
          </Link>
        </span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Art Glamour Home">
          <BrandLogo size="sm" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {links.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : !item.href.startsWith('/#') && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? 'font-semibold text-resin-orange-text'
                    : 'text-ink-secondary hover:text-resin-orange-text'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions: Clean on /, Showcase + WhatsApp + My Orders on Store Routes */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isLanding ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href={customerUser ? '/account' : '/login'}>
                <Button variant="ghost" size="sm" leftIcon={<UserRound className="h-4 w-4" />}>
                  {customerUser ? 'My Orders' : 'Sign In'}
                </Button>
              </Link>
              <Link href="/shop">
                <Button variant="primary" size="sm">
                  View Collection
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Search resin pieces"
                aria-expanded={searchOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-warm bg-cream text-ink-primary transition-colors hover:bg-cream-deep"
              >
                <Search className="h-4 w-4" />
              </button>

              <Link
                href="/wishlist"
                aria-label={`Wishlist (${wishlistSlugs.length} items)`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-warm bg-cream text-ink-primary transition-colors hover:bg-cream-deep"
              >
                <Heart className="h-4 w-4" />
                {wishlistSlugs.length > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-resin-gold px-1 font-mono text-[10px] font-bold text-ink-primary">
                    {wishlistSlugs.length}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                aria-label="My Orders & Account"
                className="hidden h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-cream px-3 text-xs font-semibold text-ink-primary transition-colors hover:bg-cream-deep sm:inline-flex"
              >
                <Package className="h-4 w-4 text-resin-orange-text" />
                <span>My Orders</span>
              </Link>

              {customerUser ? (
                <a
                  href={STUDIO_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Order or enquire on WhatsApp"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-resin-orange px-3.5 text-sm font-medium text-white shadow-warm transition-colors hover:bg-resin-orange-hover"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="hidden sm:inline">WhatsApp</span>
                </a>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-resin-orange px-3.5 text-sm font-medium text-white shadow-warm transition-colors hover:bg-resin-orange-hover"
                >
                  <UserRound className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-warm bg-cream text-ink-primary lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar (Storefront pages only) */}
      {!isLanding && searchOpen && (
        <div className="border-t border-border-warm bg-cream/85 px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search varmala frame, bangles, Shiva nameplate, pooja thali..."
              aria-label="Search Art Glamour creations"
              autoFocus
              className="h-11 flex-1 rounded-xl border border-border-warm bg-surface px-4 text-sm text-ink-primary placeholder:text-ink-muted focus:border-resin-orange focus:outline-none focus:ring-2 focus:ring-resin-orange/20"
            />
            <Button type="submit" size="md">
              Search
            </Button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border-warm bg-canvas px-4 py-4 lg:hidden">
          {!isLanding && (
            <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search creations..."
                aria-label="Mobile search"
                className="h-11 flex-1 rounded-xl border border-border-warm bg-cream px-3.5 text-sm text-ink-primary placeholder:text-ink-muted"
              />
              <Button type="submit" size="sm">
                Go
              </Button>
            </form>
          )}

          <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-primary hover:bg-cream"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-primary hover:bg-cream"
            >
              My Orders &amp; Google Sign-In
            </Link>
            {!isLanding && customerUser ? (
              <a
                href={STUDIO_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-resin-orange-text hover:bg-cream"
              >
                Message Studio on WhatsApp ({STUDIO_WHATSAPP_NUMBER})
              </a>
            ) : (
              <div className="rounded-xl bg-cream/70 px-3.5 py-2.5 text-xs font-medium text-ink-secondary">
                Studio WhatsApp Number: +91 {STUDIO_WHATSAPP_NUMBER}
              </div>
            )}
            <div className="mt-2 flex items-center justify-between rounded-xl border border-border-warm bg-cream px-3.5 py-2">
              <span className="text-xs font-medium text-ink-secondary">Appearance Theme</span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
