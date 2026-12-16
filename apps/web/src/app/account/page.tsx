'use client';

import {
  AlertCircle,
  Calendar,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  buildWhatsAppEnquiryUrl,
  CANCELLATION_STATUS_LABELS,
  formatInrFromPaise,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from '@art-glamour/shared';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  SkeletonBlock,
  Textarea,
  useToast,
} from '@/components/ui';
import {
  apiFetch,
  ApiRequestError,
  type AuthUserSummary,
  type CustomerOrderRecord,
} from '@/lib/apiClient';
import { useStorefront } from '@/lib/storefrontContext';

type CustomerOrderFilter = 'all' | 'active' | 'completed' | 'cancelled';

function orderStatusTone(status: OrderStatus): 'orange' | 'gold' | 'success' | 'warning' | 'danger' {
  if (status === 'DELIVERED') return 'success';
  if (status === 'CANCELLED') return 'danger';
  if (status === 'SHIPPED' || status === 'READY_FOR_DISPATCH') return 'gold';
  return 'orange';
}

export default function CustomerAccountAndOrdersPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const { setCustomerUser } = useStorefront();

  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [orderFilter, setOrderFilter] = useState<CustomerOrderFilter>('all');
  const [loading, setLoading] = useState(true);
  const [offlineNote, setOfflineNote] = useState<string | null>(null);

  const [cancelTargetOrder, setCancelTargetOrder] = useState<CustomerOrderRecord | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const loadAccountAndOrders = useCallback(async () => {
    try {
      setLoading(true);
      const me = await apiFetch<{ user: AuthUserSummary }>('/auth/me');
      setUser(me.user);
      setCustomerUser(me.user);
      const myOrders = await apiFetch<{ items: CustomerOrderRecord[] }>('/orders/my');
      setOrders(myOrders.items ?? []);
    } catch (err) {
      if (err instanceof ApiRequestError && err.statusCode === 401) {
        setUser(null);
        setCustomerUser(null);
        setOrders([]);
      } else {
        setOfflineNote(
          'Could not connect to the Art Glamour API server. Start apps/api to view your live Google session and orders.',
        );
      }
    } finally {
      setLoading(false);
    }
  }, [setCustomerUser]);

  useEffect(() => {
    void loadAccountAndOrders();
  }, [loadAccountAndOrders]);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
      setUser(null);
      setCustomerUser(null);
      setOrders([]);
      pushToast({ tone: 'info', title: 'Signed out cleanly' });
      router.push('/login');
    } catch {
      pushToast({ tone: 'error', title: 'Could not reach API for sign out' });
    }
  };

  const handleSubmitCancellation = async (e: FormEvent) => {
    e.preventDefault();
    if (!cancelTargetOrder) return;
    if (cancelReason.trim().length < 5) {
      pushToast({
        tone: 'warning',
        title: 'Please share a brief reason (at least 5 characters)',
      });
      return;
    }

    try {
      setSubmittingCancel(true);
      await apiFetch(`/orders/${cancelTargetOrder.id}/cancellation-request`, {
        method: 'POST',
        body: JSON.stringify({ reason: cancelReason.trim() }),
      });
      pushToast({
        tone: 'success',
        title: 'Cancellation Request Submitted',
        description:
          'The business owner will review your request. Your order stays active until approved.',
      });
      setCancelTargetOrder(null);
      setCancelReason('');
      await loadAccountAndOrders();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Unable to Submit Request',
        description: err instanceof ApiRequestError ? err.message : 'Please try again.',
      });
    } finally {
      setSubmittingCancel(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1 py-14">
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
          {loading ? (
            <Card tone="elevated" className="space-y-4 p-8" aria-busy="true">
              <h1 className="sr-only">Loading My Orders and Account</h1>
              <SkeletonBlock className="h-8 w-48" />
              <SkeletonBlock className="h-5 w-72" />
              <SkeletonBlock className="h-24 w-full" />
            </Card>
          ) : !user ? (
            <div className="space-y-6">
              <div className="text-center">
                <Badge tone="orange">Customer Account · My Orders</Badge>
                <h1 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
                  My Orders &amp; Tracking
                </h1>
              </div>
              <EmptyState
                icon={<UserRound className="h-5 w-5" />}
                title="Sign In With Google to View My Orders"
                description={
                  offlineNote ??
                  'Orders confirmed with Art Glamour on WhatsApp appear here once you sign in with your Gmail address.'
                }
                action={
                  <Link href="/login">
                    <Button>Sign In with Google</Button>
                  </Link>
                }
              />
            </div>
          ) : (
            <>
              {/* Customer Profile Summary */}
              <Card tone="elevated" className="space-y-5 p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Badge tone="gold">Verified Google Account</Badge>
                    <h1 className="mt-2 font-display text-3xl font-semibold text-ink-primary">
                      {user.name ?? 'Art Glamour Customer'}
                    </h1>
                    <p className="mt-1 inline-flex items-center gap-2 text-sm text-ink-secondary">
                      <Mail className="h-4 w-4 text-resin-orange-text" />
                      {user.email}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href="/shop">
                      <Button variant="secondary" size="sm">
                        Browse Showcase
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<LogOut className="h-4 w-4" />}
                      onClick={handleLogout}
                    >
                      Sign Out
                    </Button>
                  </div>
                </div>
              </Card>

              {/* My Orders Section */}
              {(() => {
                const activeOrders = orders.filter(
                  (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED',
                );
                const completedOrders = orders.filter((o) => o.status === 'DELIVERED');
                const cancelledOrders = orders.filter((o) => o.status === 'CANCELLED');

                const renderCustomerOrderCard = (order: CustomerOrderRecord) => {
                  const latestCancel = order.cancellationRequests[0] ?? null;
                  const hasPendingCancel = order.cancellationRequests.some(
                    (c) => c.status === 'PENDING',
                  );
                  const canRequestCancel =
                    order.status !== 'CANCELLED' &&
                    order.status !== 'DELIVERED' &&
                    !hasPendingCancel;

                  return (
                    <Card key={order.id} tone="elevated" className="space-y-5 p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-warm pb-4">
                        <div>
                          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-resin-orange-text">
                            Order ID: {order.orderNumber}
                          </span>
                          <h3 className="mt-1 font-display text-2xl font-semibold text-ink-primary">
                            {order.productSummary}
                          </h3>
                          <p className="mt-1 text-xs text-ink-muted">
                            Created on {new Date(order.createdAt).toLocaleDateString('en-IN')}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <Badge tone={orderStatusTone(order.status)}>
                            {ORDER_STATUS_LABELS[order.status]}
                          </Badge>
                          <p className="mt-2 font-mono text-lg font-semibold text-ink-primary tabular-nums-inr">
                            {formatInrFromPaise(order.totalPaise)}
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl bg-cream p-4 text-xs text-ink-secondary">
                          <div className="flex items-center gap-1.5 font-semibold text-ink-primary">
                            <Calendar className="h-4 w-4 text-resin-orange-text" />
                            Estimated Delivery / Craft Timeline
                          </div>
                          <p className="mt-1.5">
                            {order.estimatedDeliveryAt
                              ? new Date(order.estimatedDeliveryAt).toLocaleDateString('en-IN', {
                                  dateStyle: 'medium',
                                })
                              : 'Studio timeline will be updated by owner shortly.'}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-cream p-4 text-xs text-ink-secondary">
                          <div className="flex items-center gap-1.5 font-semibold text-ink-primary">
                            <ShieldCheck className="h-4 w-4 text-resin-orange-text" />
                            Order Notes
                          </div>
                          <p className="mt-1.5">
                            {order.customerNotes ?? 'No extra studio notes added yet.'}
                          </p>
                        </div>
                      </div>

                      {/* Visual Order Progress & Delivery Estimate History */}
                      <OrderTimeline
                        status={order.status}
                        statusHistory={order.statusHistory ?? []}
                      />

                      {/* Latest Cancellation Request Status */}
                      {latestCancel && (
                        <div className="rounded-2xl border border-border-warm bg-cream-deep/60 p-4 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-ink-primary">
                              Cancellation Request Status
                            </span>
                            <Badge
                              tone={
                                latestCancel.status === 'APPROVED'
                                  ? 'danger'
                                  : latestCancel.status === 'REJECTED'
                                    ? 'warning'
                                    : 'gold'
                              }
                            >
                              {CANCELLATION_STATUS_LABELS[latestCancel.status]}
                            </Badge>
                          </div>
                          <p className="mt-2 text-ink-secondary">
                            <strong>Your reason:</strong> {latestCancel.reason}
                          </p>
                          {latestCancel.decisionReason && (
                            <p className="mt-1 text-ink-secondary">
                              <strong>Owner note:</strong> {latestCancel.decisionReason}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <a
                          href={buildWhatsAppEnquiryUrl(
                            order.productSummary,
                            `Order ID: ${order.orderNumber}`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<MessageCircle className="h-4 w-4" />}
                          >
                            Message Owner About This Order
                          </Button>
                        </a>

                        {canRequestCancel && (
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<AlertCircle className="h-4 w-4" />}
                            onClick={() => setCancelTargetOrder(order)}
                          >
                            Request Cancellation
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                };

                return (
                  <section className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <Badge tone="orange">My Orders ({orders.length})</Badge>
                        <h2 className="mt-2 font-display text-3xl font-semibold text-ink-primary">
                          Orders Confirmed via WhatsApp
                        </h2>
                        <p className="mt-1 text-xs text-ink-secondary">
                          Only orders linked to <strong>{user.email}</strong> are shown here.
                        </p>
                      </div>

                      {orders.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              { id: 'all', label: `All (${orders.length})` },
                              { id: 'active', label: `Active (${activeOrders.length})` },
                              { id: 'completed', label: `Completed (${completedOrders.length})` },
                              { id: 'cancelled', label: `Cancelled (${cancelledOrders.length})` },
                            ] as const
                          ).map((pill) => (
                            <button
                              key={pill.id}
                              type="button"
                              onClick={() => setOrderFilter(pill.id)}
                              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                                orderFilter === pill.id
                                  ? 'bg-resin-orange text-white shadow-sm'
                                  : 'border border-border-warm bg-cream text-ink-secondary hover:text-ink-primary'
                              }`}
                            >
                              {pill.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {orders.length === 0 ? (
                      <EmptyState
                        icon={<Package className="h-5 w-5" />}
                        title="No Orders Linked to This Gmail Yet"
                        description={`Confirmed an order on WhatsApp? Ask the studio owner to attach your order ID to ${user.email}, and it will appear here automatically.`}
                        action={
                          <Link href="/shop">
                            <Button>Explore Handmade Collection</Button>
                          </Link>
                        }
                      />
                    ) : (
                      <div className="space-y-8">
                        {(orderFilter === 'all' || orderFilter === 'active') && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-border-warm pb-2">
                              <h3 className="font-display text-2xl font-semibold text-ink-primary">
                                Active Orders ({activeOrders.length})
                              </h3>
                              <span className="text-xs text-ink-muted">In progress until delivered</span>
                            </div>
                            {activeOrders.length === 0 ? (
                              <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                                No active orders right now.
                              </Card>
                            ) : (
                              <div className="space-y-5">
                                {activeOrders.map(renderCustomerOrderCard)}
                              </div>
                            )}
                          </div>
                        )}

                        {(orderFilter === 'all' || orderFilter === 'completed') && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-border-warm pb-2">
                              <h3 className="font-display text-2xl font-semibold text-ink-primary">
                                Completed Orders ({completedOrders.length})
                              </h3>
                              <span className="text-xs text-ink-muted">Delivered keepsakes</span>
                            </div>
                            {completedOrders.length === 0 ? (
                              <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                                No delivered orders yet. Orders move here once delivered.
                              </Card>
                            ) : (
                              <div className="space-y-5">
                                {completedOrders.map(renderCustomerOrderCard)}
                              </div>
                            )}
                          </div>
                        )}

                        {(orderFilter === 'all' || orderFilter === 'cancelled') &&
                          (cancelledOrders.length > 0 || orderFilter === 'cancelled') && (
                            <div className="space-y-4">
                              <div className="flex items-center justify-between border-b border-border-warm pb-2">
                                <h3 className="font-display text-2xl font-semibold text-ink-primary">
                                  Cancelled Orders ({cancelledOrders.length})
                                </h3>
                                <span className="text-xs text-ink-muted">Owner-approved cancellations</span>
                              </div>
                              {cancelledOrders.length === 0 ? (
                                <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                                  No cancelled orders.
                                </Card>
                              ) : (
                                <div className="space-y-5">
                                  {cancelledOrders.map(renderCustomerOrderCard)}
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    )}
                  </section>
                );
              })()}
            </>
          )}
        </div>
      </main>
      <SiteFooter />

      {/* Cancellation Request Modal (Never directly cancels order) */}
      <Modal
        open={Boolean(cancelTargetOrder)}
        onClose={() => setCancelTargetOrder(null)}
        title="Request Order Cancellation"
        subtitle={
          cancelTargetOrder ? `Order ID: ${cancelTargetOrder.orderNumber}` : undefined
        }
      >
        <form onSubmit={handleSubmitCancellation} className="space-y-4">
          <p className="text-xs leading-relaxed text-ink-secondary">
            Submitting a request notifies the business owner. Because handmade resin pouring cannot be
            reversed once started, your order is only marked cancelled after the owner approves this
            request.
          </p>
          <Textarea
            id="cancel-reason"
            label="Reason for Cancellation Request *"
            placeholder="Share why you need to cancel or modify this order..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCancelTargetOrder(null)}
            >
              Keep Order
            </Button>
            <Button type="submit" loading={submittingCancel}>
              Submit Request to Owner
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
