import { Badge, Card } from '@/components/ui';

const colorSwatches = [
  { name: 'Warm Gloss White', token: '--bg-canvas', hex: '#FFFDF9', role: 'Primary page canvas & highlights' },
  { name: 'Resin Cream', token: '--bg-cream', hex: '#FAF3E8', role: 'Storytelling bands & secondary surfaces' },
  { name: 'Deep Honey Cream', token: '--bg-cream-deep', hex: '#F2E3CD', role: 'Hover washes, banners & subtle containers' },
  { name: 'Amber Resin Orange', token: '--accent-orange', hex: '#BF5012', role: 'Primary CTAs, active tabs (4.8:1 AA contrast)' },
  { name: 'Luminous Tangerine', token: '--accent-orange-bright', hex: '#E0742B', role: 'Warm resin gradients, decorative accents' },
  { name: 'Champagne Gold', token: '--accent-gold', hex: '#C89B3C', role: 'Foil trim, crest frames, heirloom accents' },
  { name: 'Espresso Charcoal', token: '--ink-primary', hex: '#241C16', role: 'Primary headings & high-contrast body text' },
  { name: 'Walnut Taupe', token: '--ink-secondary', hex: '#5C4D42', role: 'Descriptions, labels & metadata' },
];

export function DesignTokensSection() {
  return (
    <section className="space-y-10">
      <div>
        <Badge tone="orange">01 · Color System &amp; Typography</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
          Orange, White &amp; Cream Resin Tokens
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
          Derived from real ivory resin bases, sunlit amber bangles, and champagne gold foil across
          your studio collection.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {colorSwatches.map((swatch) => (
            <Card key={swatch.token} tone="elevated" className="overflow-hidden p-3">
              <div
                className="h-20 w-full rounded-xl border border-border-warm"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink-primary">{swatch.name}</p>
                <span className="font-mono text-xs text-ink-muted">{swatch.hex}</span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-resin-orange-text">{swatch.token}</p>
              <p className="mt-1 text-xs text-ink-secondary">{swatch.role}</p>
            </Card>
          ))}
        </div>
      </div>

      <Card tone="cream" className="p-6 sm:p-8">
        <h3 className="font-display text-2xl font-semibold text-ink-primary">Typography &amp; Scale</h3>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border-warm bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-resin-orange-text">
              Display Serif
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-ink-primary">
              Cormorant Garamond
            </p>
            <p className="mt-2 text-xs text-ink-secondary">
              Used for storytelling headlines, collection names, and heirloom elegance.
            </p>
          </div>
          <div className="rounded-2xl border border-border-warm bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-resin-orange-text">
              UI &amp; Body Sans
            </p>
            <p className="mt-2 font-sans text-2xl font-semibold text-ink-primary">
              Plus Jakarta Sans
            </p>
            <p className="mt-2 text-xs text-ink-secondary">
              Used for navigation, customization labels, checkout forms, and admin tables.
            </p>
          </div>
          <div className="rounded-2xl border border-border-warm bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-resin-orange-text">
              Tabular Mono
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-ink-primary tabular-nums-inr">
              ₹8,499 · AG-0042
            </p>
            <p className="mt-2 text-xs text-ink-secondary">
              Used for INR prices, order IDs, UTR references, and timestamp logs.
            </p>
          </div>
        </div>
      </Card>
    </section>
  );
}
