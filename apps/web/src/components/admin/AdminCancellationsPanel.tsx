'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatInrFromPaise } from '@art-glamour/shared';
import { Badge, Button, Card, Modal, Textarea, useToast } from '@/components/ui';
import { apiFetch, ApiRequestError } from '@/lib/apiClient';

export interface AdminCancellationRow {
  id: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  decisionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  order: {
    id: string;
    orderNumber: string;
    customerEmail: string;
    customerName: string | null;
    productSummary: string;
    totalPaise: number;
    status: string;
  };
}

interface AdminCancellationsPanelProps {
  requests: AdminCancellationRow[];
  onRefresh: () => Promise<void>;
}

export function AdminCancellationsPanel({
  requests,
  onRefresh,
}: AdminCancellationsPanelProps) {
  const { pushToast } = useToast();
  const [decisionTarget, setDecisionTarget] = useState<{
    req: AdminCancellationRow;
    decision: 'APPROVED' | 'REJECTED';
  } | null>(null);
  const [decisionReason, setDecisionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirmDecision = async (e: FormEvent) => {
    e.preventDefault();
    if (!decisionTarget) return;
    if (decisionReason.trim().length < 3) {
      pushToast({ tone: 'warning', title: 'Please enter a brief decision reason' });
      return;
    }

    try {
      setSubmitting(true);
      await apiFetch(`/admin/cancellations/${decisionTarget.req.id}/decision`, {
        method: 'POST',
        body: JSON.stringify({
          decision: decisionTarget.decision,
          decisionReason: decisionReason.trim(),
        }),
      });
      pushToast({
        tone: 'success',
        title:
          decisionTarget.decision === 'APPROVED'
            ? 'Cancellation Approved & Order Cancelled'
            : 'Cancellation Request Rejected',
      });
      setDecisionTarget(null);
      setDecisionReason('');
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Unable to submit decision',
        description: err instanceof ApiRequestError ? err.message : 'Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const pendingRequests = requests.filter((r) => r.status === 'PENDING');
  const approvedCancelled = requests.filter((r) => r.status === 'APPROVED');
  const rejectedRequests = requests.filter((r) => r.status === 'REJECTED');

  const renderRequestCard = (req: AdminCancellationRow) => (
    <Card key={req.id} tone="elevated" className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-resin-orange-text">
              {req.order.orderNumber}
            </span>
            <Badge
              tone={
                req.status === 'PENDING'
                  ? 'warning'
                  : req.status === 'APPROVED'
                    ? 'danger'
                    : 'gold'
              }
            >
              {req.status}
            </Badge>
          </div>
          <h3 className="mt-1 font-display text-xl font-semibold text-ink-primary">
            {req.order.productSummary}
          </h3>
          <p className="text-xs text-ink-secondary">
            Customer: <strong>{req.order.customerEmail}</strong> · Amount:{' '}
            {formatInrFromPaise(req.order.totalPaise)}
          </p>
        </div>
        <span className="text-xs text-ink-muted">
          Requested {new Date(req.createdAt).toLocaleDateString('en-IN')}
        </span>
      </div>

      <div className="rounded-2xl bg-cream p-3.5 text-xs text-ink-secondary">
        <p>
          <strong className="text-ink-primary">Customer Reason:</strong> {req.reason}
        </p>
        {req.decisionReason && (
          <p className="mt-1.5">
            <strong className="text-ink-primary">Owner Decision Note:</strong>{' '}
            {req.decisionReason}
          </p>
        )}
      </div>

      {req.status === 'PENDING' && (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
            onClick={() => {
              setDecisionReason('');
              setDecisionTarget({ req, decision: 'APPROVED' });
            }}
          >
            Approve Cancellation
          </Button>
          <Button
            size="sm"
            variant="danger"
            leftIcon={<XCircle className="h-3.5 w-3.5" />}
            onClick={() => {
              setDecisionReason('');
              setDecisionTarget({ req, decision: 'REJECTED' });
            }}
          >
            Reject Request
          </Button>
        </div>
      )}
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-ink-primary">
          Customer Cancellation Requests ({requests.length})
        </h2>
        <p className="text-xs text-ink-secondary">
          Orders only become Cancelled when you explicitly approve a customer request. Approved
          cancellations also appear under Cancelled Orders inside the Orders tab.
        </p>
      </div>

      {requests.length === 0 ? (
        <Card tone="outlined" className="p-6 text-center text-sm text-ink-secondary">
          No customer cancellation requests submitted yet.
        </Card>
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h3 className="border-b border-border-warm pb-2 font-display text-xl font-semibold text-ink-primary">
              Pending Owner Review ({pendingRequests.length})
            </h3>
            {pendingRequests.length === 0 ? (
              <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                No pending cancellation requests.
              </Card>
            ) : (
              <div className="space-y-4">{pendingRequests.map(renderRequestCard)}</div>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="border-b border-border-warm pb-2 font-display text-xl font-semibold text-ink-primary">
              Approved / Cancelled Orders List ({approvedCancelled.length})
            </h3>
            {approvedCancelled.length === 0 ? (
              <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                No approved cancellation requests yet.
              </Card>
            ) : (
              <div className="space-y-4">{approvedCancelled.map(renderRequestCard)}</div>
            )}
          </section>

          {rejectedRequests.length > 0 && (
            <section className="space-y-3">
              <h3 className="border-b border-border-warm pb-2 font-display text-xl font-semibold text-ink-primary">
                Rejected Cancellation Requests ({rejectedRequests.length})
              </h3>
              <div className="space-y-4">{rejectedRequests.map(renderRequestCard)}</div>
            </section>
          )}
        </div>
      )}

      <Modal
        open={Boolean(decisionTarget)}
        onClose={() => setDecisionTarget(null)}
        title={
          decisionTarget?.decision === 'APPROVED'
            ? 'Approve Cancellation Request'
            : 'Reject Cancellation Request'
        }
        subtitle={
          decisionTarget ? `Order ${decisionTarget.req.order.orderNumber}` : undefined
        }
      >
        <form onSubmit={handleConfirmDecision} className="space-y-4">
          <p className="text-xs text-ink-secondary">
            {decisionTarget?.decision === 'APPROVED'
              ? 'Approving marks this order as CANCELLED across both Admin Dashboard and customer My Orders.'
              : 'Rejecting keeps this order active and shows your explanation inside customer My Orders.'}
          </p>
          <Textarea
            id="admin-decision-reason"
            label="Owner Decision Reason *"
            placeholder="e.g., Resin pour has not begun yet — approved / Resin already cured — cannot cancel."
            value={decisionReason}
            onChange={(e) => setDecisionReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setDecisionTarget(null)}>
              Back
            </Button>
            <Button type="submit" loading={submitting}>
              Confirm Decision
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
