import { AlertCircle, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { Card } from './Card';

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-cream-deep/75 ${className}`}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden p-4">
      <SkeletonBlock className="aspect-[4/5] w-full rounded-xl" />
      <SkeletonBlock className="mt-4 h-4 w-24" />
      <SkeletonBlock className="mt-2 h-6 w-3/4" />
      <SkeletonBlock className="mt-3 h-5 w-28" />
    </Card>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <Card tone="cream" className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-resin-apricot text-resin-orange-text">
        {icon ?? <Sparkles className="h-5 w-5" />}
      </div>
      <h3 className="font-display text-2xl font-semibold text-ink-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-ink-secondary">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load this section',
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <Card tone="outlined" className="border-status-danger/30 bg-status-danger-bg/40 p-6 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-status-danger-bg text-status-danger">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="font-display text-xl font-semibold text-ink-primary">{title}</h3>
      <p className="mt-1.5 text-sm text-ink-secondary">{description}</p>
      {onRetry && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </Card>
  );
}
