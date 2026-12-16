import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'cream' | 'orange' | 'gold' | 'success' | 'warning' | 'danger';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  cream: 'bg-cream text-ink-primary border border-border-warm',
  orange: 'bg-resin-apricot text-resin-orange-text border border-resin-orange-bright/30',
  gold: 'bg-resin-gold-soft text-ink-primary border border-resin-gold/40',
  success: 'bg-status-success-bg text-status-success border border-status-success/25',
  warning: 'bg-status-warning-bg text-status-warning border border-status-warning/25',
  danger: 'bg-status-danger-bg text-status-danger border border-status-danger/25',
};

export function Badge({ tone = 'cream', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide',
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
