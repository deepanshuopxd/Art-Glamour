'use client';

import { MessageCircle, Palette } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Card, Select, useToast } from '@/components/ui';
import { apiFetch, ApiRequestError } from '@/lib/apiClient';

export interface AdminInquiryRow {
  id: string;
  fullName: string;
  mobile: string;
  craftType: string;
  eventDate: string | null;
  resinTone: string;
  brief: string;
  status: 'NEW' | 'REVIEWED' | 'QUOTED' | 'ARCHIVED';
  createdAt: string;
}

interface AdminInquiriesPanelProps {
  inquiries: AdminInquiryRow[];
  onRefresh: () => Promise<void>;
}

export function AdminInquiriesPanel({ inquiries, onRefresh }: AdminInquiriesPanelProps) {
  const { pushToast } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleStatusChange = async (
    inq: AdminInquiryRow,
    nextStatus: AdminInquiryRow['status'],
  ) => {
    try {
      setBusyId(inq.id);
      await apiFetch(`/admin/inquiries/${inq.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      pushToast({ tone: 'success', title: `Enquiry marked as ${nextStatus}` });
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Status update failed',
        description: err instanceof ApiRequestError ? err.message : 'Unable to update.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-ink-primary">
          Custom Commission Enquiries ({inquiries.length})
        </h2>
        <p className="text-xs text-ink-secondary">
          Bespoke briefs submitted by customers on the Custom Orders page.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <Card tone="outlined" className="p-6 text-center text-xs text-ink-secondary">
          No custom commission enquiries submitted yet.
        </Card>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => {
            const digits = inq.mobile.replace(/\D/g, '');
            const waNumber = digits.length === 10 ? `91${digits}` : digits;
            const waFollowUp =
              waNumber.length >= 10
                ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
                    `Hello ${inq.fullName}, thank you for contacting Art Glamour about your ${inq.craftType} keepsake!`,
                  )}`
                : null;

            return (
              <Card key={inq.id} tone="elevated" className="space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={
                          inq.status === 'NEW'
                            ? 'orange'
                            : inq.status === 'QUOTED'
                              ? 'success'
                              : 'gold'
                        }
                      >
                        {inq.status}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                        <Palette className="h-3.5 w-3.5 text-resin-orange-text" />
                        {inq.craftType} · {inq.resinTone}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-ink-primary">
                      {inq.fullName}
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      Mobile / WhatsApp: <strong>{inq.mobile}</strong>
                      {inq.eventDate ? ` · Occasion Date: ${inq.eventDate}` : ''}
                    </p>
                  </div>

                  <span className="text-xs text-ink-muted">
                    {new Date(inq.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>

                <p className="rounded-2xl bg-cream p-3.5 text-xs leading-relaxed text-ink-secondary">
                  {inq.brief}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="w-48">
                    <Select
                      id={`inq-${inq.id}`}
                      label="Enquiry Status"
                      value={inq.status}
                      disabled={busyId === inq.id}
                      onChange={(e) =>
                        void handleStatusChange(
                          inq,
                          e.target.value as AdminInquiryRow['status'],
                        )
                      }
                    >
                      <option value="NEW">NEW</option>
                      <option value="REVIEWED">REVIEWED</option>
                      <option value="QUOTED">QUOTED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </Select>
                  </div>

                  {waFollowUp && (
                    <a href={waFollowUp} target="_blank" rel="noopener noreferrer">
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<MessageCircle className="h-3.5 w-3.5" />}
                      >
                        Reply to Customer on WhatsApp
                      </Button>
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
