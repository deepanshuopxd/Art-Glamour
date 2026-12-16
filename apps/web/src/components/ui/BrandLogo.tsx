import Image from 'next/image';
import { cn } from '@/lib/cn';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { px: 42, ring: 'p-0.5' },
  md: { px: 56, ring: 'p-1' },
  lg: { px: 96, ring: 'p-1.5' },
};

/**
 * Frames the Art Glamour circular gold filigree emblem seamlessly
 * inside our warm cream, white, and amber-orange aesthetic.
 */
export function BrandLogo({
  size = 'md',
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const { px, ring } = sizeMap[size];

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <div
        className={cn(
          'relative shrink-0 rounded-full bg-gradient-to-br from-resin-gold via-amber-200 to-resin-orange-bright shadow-warm',
          ring,
        )}
      >
        <div className="overflow-hidden rounded-full bg-cream ring-2 ring-canvas">
          <Image
            src="/images/brand/art-glamour-logo-seal.png"
            alt="Art Glamour — Crafting Memories in Resin"
            width={px}
            height={px}
            className="block rounded-full object-cover"
            priority={size !== 'sm'}
          />
        </div>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-xl font-semibold tracking-wide text-ink-primary sm:text-2xl">
            Art Glamour
          </span>
          <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.2em] text-resin-orange-text">
            Crafting Memories in Resin
          </span>
        </div>
      )}
    </div>
  );
}
