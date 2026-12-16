'use client';

import { CalendarClock, Check, CircleDot, XCircle } from 'lucide-react';
import { ORDER_STATUS_LABELS, type OrderStatus } from '@art-glamour/shared';

const WORKFLOW_STEPS: OrderStatus[] = [
  'ORDER_PLACED',
  'ORDER_CONFIRMED',
  'IN_PRODUCTION',
  'READY_FOR_DISPATCH',
  'SHIPPED',
  'DELIVERED',
];

export interface OrderHistoryEntry {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  note: string | null;
  createdAt: string;
}

interface OrderTimelineProps {
  status: OrderStatus;
  statusHistory: OrderHistoryEntry[];
  compact?: boolean;
}

export function OrderTimeline({ status, statusHistory, compact = false }: OrderTimelineProps) {
  const isCancelled = status === 'CANCELLED';
  const currentStepIndex = isCancelled
    ? -1
    : WORKFLOW_STEPS.indexOf(status);

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="rounded-2xl border border-border-warm bg-cream/65 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Live Order Progress
            </span>
            {isCancelled && (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-danger-bg px-2.5 py-0.5 text-[11px] font-semibold text-status-danger">
                <XCircle className="h-3.5 w-3.5" />
                Order Cancelled
              </span>
            )}
          </div>

          <ol className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {WORKFLOW_STEPS.map((step, idx) => {
              const completed = !isCancelled && currentStepIndex >= idx;
              const isCurrent = !isCancelled && currentStepIndex === idx;
              return (
                <li
                  key={step}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                    completed
                      ? isCurrent
                        ? 'border-resin-orange bg-resin-apricot/75 font-semibold text-ink-primary'
                        : 'border-status-success/35 bg-status-success-bg/45 text-ink-primary'
                      : 'border-border-warm bg-canvas/70 text-ink-muted'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      completed
                        ? isCurrent
                          ? 'bg-resin-orange text-white'
                          : 'bg-status-success text-white'
                        : 'bg-cream-deep text-ink-muted'
                    }`}
                  >
                    {completed && !isCurrent ? (
                      <Check className="h-3 w-3" />
                    ) : isCurrent ? (
                      <CircleDot className="h-3 w-3" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span className="leading-tight">{ORDER_STATUS_LABELS[step]}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {statusHistory.length > 0 && (
        <div className="rounded-2xl border border-border-warm bg-cream/45 p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
            <CalendarClock className="h-4 w-4 text-resin-orange-text" />
            <span>Status &amp; Delivery Estimate History ({statusHistory.length})</span>
          </div>
          <ul className="space-y-2 border-l-2 border-resin-gold/45 pl-3.5 text-xs">
            {statusHistory.map((entry) => {
              const toLabel =
                ORDER_STATUS_LABELS[entry.toStatus as OrderStatus] ?? entry.toStatus;
              const isEtaNote = entry.note?.includes('[ETA:');
              return (
                <li key={entry.id} className="relative space-y-0.5">
                  <span
                    className={`absolute -left-[19px] top-1.5 h-2.5 w-2.5 rounded-full border border-canvas ${
                      isEtaNote ? 'bg-resin-gold' : 'bg-resin-orange'
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink-primary">{toLabel}</span>
                    <span className="text-[11px] text-ink-muted">
                      {new Date(entry.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                  {entry.note && <p className="text-ink-secondary">{entry.note}</p>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
