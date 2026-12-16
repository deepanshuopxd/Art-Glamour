import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type CardTone = 'elevated' | 'cream' | 'outlined' | 'apricot';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
}

const toneClasses: Record<CardTone, string> = {
  elevated: 'bg-surface border border-border-warm shadow-warm',
  cream: 'bg-cream border border-border-warm',
  outlined: 'bg-canvas border border-border-warm',
  apricot: 'bg-resin-apricot/65 border border-resin-orange-bright/25',
};

export function Card({ tone = 'elevated', className, ...props }: CardProps) {
  return (
    <div
      className={cn('rounded-2xl transition-shadow duration-200', toneClasses[tone], className)}
      {...props}
    />
  );
}
