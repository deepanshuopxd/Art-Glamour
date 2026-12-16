'use client';

import { Mail, Package, Search, UserRound } from 'lucide-react';
import { useState } from 'react';
import { formatInrFromPaise, ORDER_STATUS_LABELS, type OrderStatus } from '@art-glamour/shared';
import { Badge, Card } from '@/components/ui';

export interface AdminCustomerRow {
  id: string;
  email: string;
  name: string | null;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  createdAt: string;
  orderCount: number;
  activeOrderCount: number;
  deliveredOrderCount: number;
  totalSpendPaise: number;
  orders: Array<{
    id: string;
    orderNumber: string;
    productSummary: string;
    totalPaise: number;
    status: OrderStatus;
    estimatedDeliveryAt: string | null;
    createdAt: string;
  }>;
}

interface AdminCustomersPanelProps {
  customers: AdminCustomerRow[];
}

export function AdminCustomersPanel({ customers }: AdminCustomersPanelProps) {
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const normalizedQ = query.trim().toLowerCase();
  const filtered = customers.filter(
    (c) =>
      !normalizedQ ||
      c.email.toLowerCase().includes(normalizedQ) ||
      (c.name?.toLowerCase().includes(normalizedQ) ?? false),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink-primary">
            Registered Google Accounts ({customers.length})
          </h2>
          <p className="text-xs text-ink-secondary">
            Only registered Gmail accounts shown here can receive new orders. Search by Gmail or name.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer Gmail or name..."
            aria-label="Search customers"
            className="h-9 w-full rounded-xl border border-border-warm bg-surface pl-9 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-resin-orange focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card tone="outlined" className="p-6 text-center text-xs text-ink-secondary">
          No registered customer accounts match your search.
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const isExpanded = expandedId === c.id;
            return (
              <Card key={c.id} tone="elevated" className="space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-xl font-semibold text-ink-primary">
                        <UserRound className="h-4 w-4 text-resin-orange-text" />
                        {c.name ?? 'Google Customer'}
                      </span>
                      <Badge tone={c.role === 'CUSTOMER' ? 'cream' : 'orange'}>{c.role}</Badge>
                    </div>
                    <p className="inline-flex items-center gap-1.5 text-xs text-ink-secondary">
                      <Mail className="h-3.5 w-3.5 text-resin-orange-text" />
                      <strong>{c.email}</strong>
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      Joined {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-right">
                    <div className="rounded-xl bg-cream px-3 py-2 text-xs">
                      <span className="block text-[10px] uppercase tracking-wider text-ink-muted">
                        Orders
                      </span>
                      <strong className="font-mono text-sm text-ink-primary">
                        {c.orderCount} ({c.activeOrderCount} active · {c.deliveredOrderCount} delivered)
                      </strong>
                    </div>
                    <div className="rounded-xl bg-cream px-3 py-2 text-xs">
                      <span className="block text-[10px] uppercase tracking-wider text-ink-muted">
                        Active Value
                      </span>
                      <strong className="font-mono text-sm text-resin-orange-text tabular-nums-inr">
                        {formatInrFromPaise(c.totalSpendPaise)}
                      </strong>
                    </div>
                  </div>
                </div>

                {c.orders.length > 0 && (
                  <div className="border-t border-border-warm pt-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : c.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-resin-orange-text hover:underline"
                    >
                      <Package className="h-3.5 w-3.5" />
                      {isExpanded ? 'Hide Order History' : `View Order History (${c.orders.length})`}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 space-y-2">
                        {c.orders.map((ord) => (
                          <div
                            key={ord.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <span className="font-mono font-semibold text-resin-orange-text">
                                {ord.orderNumber}
                              </span>{' '}
                              · <strong className="text-ink-primary">{ord.productSummary}</strong>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge tone="gold">{ORDER_STATUS_LABELS[ord.status]}</Badge>
                              <span className="font-mono font-semibold text-ink-primary">
                                {formatInrFromPaise(ord.totalPaise)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
