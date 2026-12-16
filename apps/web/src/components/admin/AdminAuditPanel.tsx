'use client';

import { Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge, Card } from '@/components/ui';

export interface AdminAuditLogRow {
  id: string;
  actorRole: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  action: string;
  resourceType: string;
  resourceId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  actor?: { email: string; name: string | null } | null;
}

interface AdminAuditPanelProps {
  logs: AdminAuditLogRow[];
}

export function AdminAuditPanel({ logs }: AdminAuditPanelProps) {
  const [filterText, setFilterText] = useState('');
  const q = filterText.trim().toLowerCase();

  const visibleLogs = logs.filter(
    (log) =>
      !q ||
      log.action.toLowerCase().includes(q) ||
      log.resourceType.toLowerCase().includes(q) ||
      (log.actor?.email.toLowerCase().includes(q) ?? false) ||
      JSON.stringify(log.metadata).toLowerCase().includes(q),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink-primary">
            Security &amp; Operations Audit History ({logs.length})
          </h2>
          <p className="text-xs text-ink-secondary">
            Tamper-recorded log of sign-ins, price updates, order creations, ETA adjustments, and
            cancellations.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter by action, Gmail, or Order ID..."
            aria-label="Filter audit logs"
            className="h-9 w-full rounded-xl border border-border-warm bg-surface pl-9 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-resin-orange focus:outline-none"
          />
        </div>
      </div>

      {visibleLogs.length === 0 ? (
        <Card tone="outlined" className="p-6 text-center text-xs text-ink-secondary">
          No audit records match this filter.
        </Card>
      ) : (
        <div className="space-y-2.5">
          {visibleLogs.map((log) => {
            const hasMetadata = log.metadata && Object.keys(log.metadata).length > 0;
            return (
              <Card key={log.id} tone="elevated" className="space-y-1.5 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-resin-orange-text" />
                    <span className="font-mono font-semibold text-ink-primary">{log.action}</span>
                    <Badge tone={log.actorRole === 'CUSTOMER' ? 'cream' : 'orange'}>
                      {log.actorRole}
                    </Badge>
                    <span className="text-ink-muted">
                      {log.resourceType} · {log.resourceId.slice(0, 8)}...
                    </span>
                  </div>
                  <span className="text-[11px] text-ink-muted">
                    {new Date(log.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>

                {log.actor && (
                  <p className="text-ink-secondary">
                    Actor: <strong>{log.actor.email}</strong>
                    {log.actor.name ? ` (${log.actor.name})` : ''}
                  </p>
                )}

                {hasMetadata && (
                  <pre className="overflow-x-auto rounded-xl bg-cream px-3 py-2 font-mono text-[11px] text-ink-secondary">
                    {JSON.stringify(log.metadata)}
                  </pre>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
