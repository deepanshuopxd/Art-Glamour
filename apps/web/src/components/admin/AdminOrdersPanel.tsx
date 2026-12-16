'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  Save,
  XCircle,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  formatInrFromPaise,
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
  type OrderStatus,
} from '@art-glamour/shared';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';
import { OrderTimeline, type OrderHistoryEntry } from '@/components/orders/OrderTimeline';
import { apiFetch, ApiRequestError } from '@/lib/apiClient';
import type { AdminProductRow } from './AdminProductsPanel';

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string | null;
  productId: string | null;
  productSummary: string;
  totalPaise: number;
  status: OrderStatus;
  estimatedDeliveryAt: string | null;
  customerNotes: string | null;
  internalAdminNotes: string | null;
  createdAt: string;
  statusHistory?: OrderHistoryEntry[];
}

export interface RegisteredCustomerOption {
  id: string;
  email: string;
  name: string | null;
}

interface AdminOrdersPanelProps {
  orders: AdminOrderRow[];
  products: AdminProductRow[];
  registeredAccounts: RegisteredCustomerOption[];
  onRefresh: () => Promise<void>;
}

type OrderSectionFilter = 'all' | 'active' | 'completed' | 'cancelled';

function generateOrderNumberSuggestion(existingOrderNumbers: Set<string> = new Set()): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const rand = Math.floor(100000 + Math.random() * 900000);
    const candidate = `AG-WA-${ymd}-${rand}`;
    if (!existingOrderNumbers.has(candidate.toUpperCase())) {
      return candidate;
    }
  }
  return `AG-WA-${ymd}-${Date.now().toString().slice(-6)}`;
}

export function AdminOrdersPanel({
  orders,
  products,
  registeredAccounts,
  onRefresh,
}: AdminOrdersPanelProps) {
  const { pushToast } = useToast();

  const existingOrderNumbers = useMemo(
    () => new Set(orders.map((o) => o.orderNumber.toUpperCase())),
    [orders],
  );

  // Order creation state (Catalog product quick-fill OR explicit manual entry)
  const [orderNumber, setOrderNumber] = useState(() =>
    generateOrderNumberSuggestion(new Set(orders.map((o) => o.orderNumber.toUpperCase()))),
  );
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [entryMode, setEntryMode] = useState<'catalog' | 'manual'>('catalog');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [productSummary, setProductSummary] = useState('');
  const [totalRupees, setTotalRupees] = useState('');
  const [etaDate, setEtaDate] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [internalAdminNotes, setInternalAdminNotes] = useState('');
  const [creating, setCreating] = useState(false);

  // Orders section filter & per-order status/ETA drafts
  const [sectionFilter, setSectionFilter] = useState<OrderSectionFilter>('all');
  const [statusDrafts, setStatusDrafts] = useState<Record<string, OrderStatus>>({});
  const [etaDrafts, setEtaDrafts] = useState<Record<string, string>>({});
  const [etaReasonDrafts, setEtaReasonDrafts] = useState<Record<string, string>>({});
  const [notesDrafts, setNotesDrafts] = useState<Record<string, string>>({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [deliveredWarningTarget, setDeliveredWarningTarget] = useState<{
    order: AdminOrderRow;
    nextStatus: OrderStatus;
  } | null>(null);

  const handleProductPick = (prodId: string) => {
    if (!prodId || prodId === '__MANUAL__') {
      const wasCatalogLinked = Boolean(selectedProductId);
      setEntryMode('manual');
      setSelectedProductId('');
      if (wasCatalogLinked) {
        setProductSummary('');
        setTotalRupees('');
      }
      return;
    }

    setEntryMode('catalog');
    setSelectedProductId(prodId);
    const found = products.find((p) => p.id === prodId);
    if (found) {
      setProductSummary(found.title);
      setTotalRupees(String(Math.round(found.basePricePaise / 100)));
    }
  };

  const handleSwitchEntryMode = (mode: 'catalog' | 'manual') => {
    setEntryMode(mode);
    if (mode === 'manual') {
      if (selectedProductId) {
        setProductSummary('');
        setTotalRupees('');
      }
      setSelectedProductId('');
    }
  };

  const normalizedEnteredEmail = customerEmail.trim().toLowerCase();
  const matchedAccount = registeredAccounts.find(
    (acc) => acc.email.toLowerCase() === normalizedEnteredEmail,
  );
  const showUnregisteredWarning = normalizedEnteredEmail.includes('@') && !matchedAccount;
  const isDuplicateOrderNumber =
    orderNumber.trim().length > 0 && existingOrderNumbers.has(orderNumber.trim().toUpperCase());

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!matchedAccount) {
      pushToast({
        tone: 'warning',
        title: 'Registered Customer Account Required',
        description: `No signed-up account found for ${normalizedEnteredEmail || 'this Gmail'}. Ask the customer to sign in with Google first.`,
      });
      return;
    }
    if (isDuplicateOrderNumber) {
      pushToast({
        tone: 'warning',
        title: 'Duplicate Order ID',
        description: `Order ID "${orderNumber.trim()}" already exists. Generate a new unique ID.`,
      });
      return;
    }
    const rupeesNum = Number(totalRupees);
    if (!Number.isFinite(rupeesNum) || rupeesNum < 1) {
      pushToast({ tone: 'warning', title: 'Enter the agreed INR total (at least ₹1)' });
      return;
    }

    const nextOrderNumber = orderNumber.trim();
    try {
      setCreating(true);
      await apiFetch('/admin/orders', {
        method: 'POST',
        body: JSON.stringify({
          orderNumber: nextOrderNumber,
          customerEmail: normalizedEnteredEmail,
          customerName: customerName.trim() || undefined,
          productId: entryMode === 'catalog' && selectedProductId ? selectedProductId : null,
          productSummary: productSummary.trim(),
          totalPaise: Math.round(rupeesNum * 100),
          status: 'ORDER_CONFIRMED',
          estimatedDeliveryAt: etaDate ? new Date(`${etaDate}T12:00:00Z`).toISOString() : null,
          customerNotes: customerNotes.trim() || undefined,
          internalAdminNotes: internalAdminNotes.trim() || undefined,
        }),
      });
      pushToast({
        tone: 'success',
        title: `Created Order ${nextOrderNumber}`,
        description: `Linked to ${normalizedEnteredEmail} in My Orders.`,
      });
      const updatedUsed = new Set(existingOrderNumbers);
      updatedUsed.add(nextOrderNumber.toUpperCase());
      setOrderNumber(generateOrderNumberSuggestion(updatedUsed));
      setCustomerEmail('');
      setCustomerName('');
      setEntryMode('catalog');
      setSelectedProductId('');
      setProductSummary('');
      setTotalRupees('');
      setEtaDate('');
      setCustomerNotes('');
      setInternalAdminNotes('');
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Could not create order',
        description: err instanceof ApiRequestError ? err.message : 'Check fields and retry.',
      });
    } finally {
      setCreating(false);
    }
  };

  const commitSaveOrderUpdate = async (o: AdminOrderRow, targetStatus: OrderStatus) => {
    const nextEtaRaw = etaDrafts[o.id];
    const nextEtaReason = etaReasonDrafts[o.id]?.trim();
    const nextCustomerNote = notesDrafts[o.id];

    try {
      setSavingOrderId(o.id);
      await apiFetch(`/admin/orders/${o.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: targetStatus,
          ...(nextEtaRaw !== undefined
            ? {
                estimatedDeliveryAt: nextEtaRaw
                  ? new Date(`${nextEtaRaw}T12:00:00Z`).toISOString()
                  : null,
              }
            : {}),
          ...(nextEtaReason ? { etaReason: nextEtaReason } : {}),
          ...(nextCustomerNote !== undefined ? { customerNotes: nextCustomerNote } : {}),
        }),
      });
      setStatusDrafts((prev) => {
        const next = { ...prev };
        delete next[o.id];
        return next;
      });
      setEtaDrafts((prev) => {
        const next = { ...prev };
        delete next[o.id];
        return next;
      });
      setEtaReasonDrafts((prev) => {
        const next = { ...prev };
        delete next[o.id];
        return next;
      });
      setNotesDrafts((prev) => {
        const next = { ...prev };
        delete next[o.id];
        return next;
      });
      pushToast({ tone: 'success', title: `Updated ${o.orderNumber}` });
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Update failed',
        description: err instanceof ApiRequestError ? err.message : 'Unable to save order.',
      });
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleRequestSaveOrderUpdate = (o: AdminOrderRow) => {
    const nextStatus = statusDrafts[o.id] ?? o.status;
    if (o.status === 'DELIVERED' && nextStatus !== 'DELIVERED') {
      setDeliveredWarningTarget({ order: o, nextStatus });
      return;
    }
    void commitSaveOrderUpdate(o, nextStatus);
  };

  const activeOrders = orders.filter(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED',
  );
  const completedOrders = orders.filter((o) => o.status === 'DELIVERED');
  const cancelledOrders = orders.filter((o) => o.status === 'CANCELLED');

  const renderOrderCard = (o: AdminOrderRow) => {
    const draftStatus = statusDrafts[o.id] ?? o.status;
    const isRevertingDelivered = o.status === 'DELIVERED' && draftStatus !== 'DELIVERED';
    const currentEta = o.estimatedDeliveryAt
      ? new Date(o.estimatedDeliveryAt).toISOString().slice(0, 10)
      : '';
    const statusBadgeTone: 'gold' | 'success' | 'danger' =
      o.status === 'CANCELLED' ? 'danger' : o.status === 'DELIVERED' ? 'success' : 'gold';

    return (
      <Card key={o.id} tone="elevated" className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-warm pb-3">
          <div>
            <span className="font-mono text-xs font-semibold text-resin-orange-text">
              {o.orderNumber}
            </span>
            <h4 className="mt-1 font-display text-xl font-semibold text-ink-primary">
              {o.productSummary}
            </h4>
            <p className="text-xs text-ink-secondary">
              Customer Gmail: <strong>{o.customerEmail}</strong>
              {o.customerName ? ` (${o.customerName})` : ''}
            </p>
          </div>
          <div className="text-right">
            <Badge tone={statusBadgeTone}>{ORDER_STATUS_LABELS[o.status]}</Badge>
            <p className="mt-1.5 font-mono text-base font-semibold text-ink-primary">
              {formatInrFromPaise(o.totalPaise)}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Select
            id={`st-${o.id}`}
            label="Update Status"
            value={draftStatus}
            onChange={(e) =>
              setStatusDrafts((prev) => ({
                ...prev,
                [o.id]: e.target.value as OrderStatus,
              }))
            }
          >
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {ORDER_STATUS_LABELS[st]}
              </option>
            ))}
          </Select>

          <Input
            id={`eta-${o.id}`}
            type="date"
            label="Estimated Delivery Date"
            value={etaDrafts[o.id] ?? currentEta}
            onChange={(e) =>
              setEtaDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))
            }
          />

          <Textarea
            id={`cnote-${o.id}`}
            label="Customer Note"
            className="min-h-[42px]"
            value={notesDrafts[o.id] ?? o.customerNotes ?? ''}
            onChange={(e) =>
              setNotesDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))
            }
          />
        </div>

        <Input
          id={`etareason-${o.id}`}
          label="Status / Delivery Estimate Change Reason (Optional — visible in customer order history)"
          placeholder="e.g., Extra 4 days needed for silica floral drying & second resin glaze"
          value={etaReasonDrafts[o.id] ?? ''}
          onChange={(e) =>
            setEtaReasonDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))
          }
        />

        {o.statusHistory && o.statusHistory.length > 0 && (
          <OrderTimeline compact status={o.status} statusHistory={o.statusHistory} />
        )}

        {isRevertingDelivered && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-status-warning/40 bg-status-warning-bg/70 p-3 text-xs text-ink-primary">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-warning" />
            <span>
              <strong>Already Delivered:</strong> This order is currently marked as Delivered. Clicking{' '}
              <em>Save Order Changes</em> will ask you to confirm moving it to{' '}
              <strong>{ORDER_STATUS_LABELS[draftStatus]}</strong>.
            </span>
          </div>
        )}

        <div className="flex justify-end">
          <Button
            size="sm"
            loading={savingOrderId === o.id}
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={() => handleRequestSaveOrderUpdate(o)}
          >
            Save Order Changes
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      {/* Create Order Form */}
      <Card tone="cream" className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink-primary">
              Create New Order
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              After confirming an order on WhatsApp, enter a unique Order ID and the customer&apos;s
              Gmail address so it appears in their <strong>My Orders</strong> page.
            </p>
          </div>

          {/* Explicit Catalog vs Manual Entry Toggle */}
          <div
            className="inline-flex rounded-full border border-border-warm bg-canvas p-1 text-xs"
            role="group"
            aria-label="Product entry mode"
          >
            <button
              type="button"
              onClick={() => handleSwitchEntryMode('catalog')}
              className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
                entryMode === 'catalog'
                  ? 'bg-resin-orange text-white shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Catalog Product
            </button>
            <button
              type="button"
              onClick={() => handleSwitchEntryMode('manual')}
              className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
                entryMode === 'manual'
                  ? 'bg-resin-orange text-white shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Manual Entry
            </button>
          </div>
        </div>

        <form onSubmit={handleCreateOrder} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Input
                id="ord-num"
                label="Unique Order ID *"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setOrderNumber(generateOrderNumberSuggestion(existingOrderNumbers))}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-resin-orange-text hover:underline"
              >
                <RefreshCw className="h-3 w-3" />
                Generate new unique ID
              </button>
              {isDuplicateOrderNumber && (
                <p className="mt-1 text-[11px] font-medium text-status-danger">
                  This Order ID already exists.
                </p>
              )}
            </div>

            <div>
              <Input
                id="ord-email"
                type="email"
                list="ag-registered-customers"
                label="Customer Gmail Address *"
                placeholder="customer@gmail.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
              />
              <datalist id="ag-registered-customers">
                {registeredAccounts.map((acc) => (
                  <option key={acc.id} value={acc.email}>
                    {acc.name ? `${acc.name} (${acc.email})` : acc.email}
                  </option>
                ))}
              </datalist>
              {matchedAccount ? (
                <p className="mt-1 text-[11px] font-medium text-status-success">
                  Account registered{matchedAccount.name ? `: ${matchedAccount.name}` : ''}
                </p>
              ) : showUnregisteredWarning ? (
                <p className="mt-1 text-[11px] font-medium text-status-danger">
                  Gmail not found in database yet. Customer must sign in with Google first.
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-ink-muted">
                  Only Gmail accounts already signed up in Art Glamour can receive orders.
                </p>
              )}
            </div>

            <Input
              id="ord-cname"
              label="Customer Name (Optional)"
              placeholder={matchedAccount?.name ?? 'e.g., Priya Verma'}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              id="ord-prod-pick"
              label="Catalog Product"
              value={entryMode === 'manual' ? '__MANUAL__' : selectedProductId}
              onChange={(e) => handleProductPick(e.target.value)}
            >
              <option value="">Choose a catalog product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({formatInrFromPaise(p.basePricePaise)})
                </option>
              ))}
              <option value="__MANUAL__">Manual Entry (Enter product manually)</option>
            </Select>

            <Input
              id="ord-summary"
              label={
                entryMode === 'manual' || !selectedProductId
                  ? 'Manual Product Name / Summary *'
                  : 'Ordered Item / Summary *'
              }
              placeholder={
                entryMode === 'manual' || !selectedProductId
                  ? 'Type custom resin product & size details'
                  : 'e.g., 18-inch Varmala Frame + Couple Names'
              }
              value={productSummary}
              onChange={(e) => setProductSummary(e.target.value)}
              required
            />

            <Input
              id="ord-total"
              type="number"
              min={1}
              label="Agreed Total (INR ₹) *"
              value={totalRupees}
              onChange={(e) => setTotalRupees(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="ord-eta"
              type="date"
              label="Estimated Delivery Date"
              value={etaDate}
              onChange={(e) => setEtaDate(e.target.value)}
            />

            <Input
              id="ord-cust-note"
              label="Customer-Visible Notes"
              placeholder="Visible inside customer's My Orders"
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
            />

            <Input
              id="ord-admin-note"
              label="Private Owner Notes"
              placeholder="Hidden from customer"
              value={internalAdminNotes}
              onChange={(e) => setInternalAdminNotes(e.target.value)}
            />
          </div>

          <Button type="submit" loading={creating} leftIcon={<Plus className="h-4 w-4" />}>
            Create Order
          </Button>
        </form>
      </Card>

      {/* Sectioned Orders Management: Active, Completed (Delivered only), Cancelled */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-2xl font-semibold text-ink-primary">
            Order Management ({orders.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${orders.length})` },
                { id: 'active', label: `Active Orders (${activeOrders.length})` },
                { id: 'completed', label: `Completed Orders (${completedOrders.length})` },
                { id: 'cancelled', label: `Cancelled Orders (${cancelledOrders.length})` },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSectionFilter(pill.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  sectionFilter === pill.id
                    ? 'bg-resin-orange text-white shadow-sm'
                    : 'border border-border-warm bg-cream text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Orders Section */}
        {(sectionFilter === 'all' || sectionFilter === 'active') && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-border-warm pb-2">
              <Package className="h-4 w-4 text-resin-orange-text" />
              <h4 className="font-display text-xl font-semibold text-ink-primary">
                Active Orders ({activeOrders.length})
              </h4>
              <span className="text-xs text-ink-muted">
                · In progress until marked Delivered
              </span>
            </div>
            {activeOrders.length === 0 ? (
              <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                No active orders right now. Orders stay here until delivered or cancelled.
              </Card>
            ) : (
              <div className="space-y-4">{activeOrders.map(renderOrderCard)}</div>
            )}
          </section>
        )}

        {/* Completed Orders Section (Strictly Delivered Only) */}
        {(sectionFilter === 'all' || sectionFilter === 'completed') && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-border-warm pb-2">
              <CheckCircle2 className="h-4 w-4 text-status-success" />
              <h4 className="font-display text-xl font-semibold text-ink-primary">
                Completed Orders ({completedOrders.length})
              </h4>
              <span className="text-xs text-ink-muted">
                · Only orders marked Delivered appear here
              </span>
            </div>
            {completedOrders.length === 0 ? (
              <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                No completed orders yet. Orders move to Completed only after delivery.
              </Card>
            ) : (
              <div className="space-y-4">{completedOrders.map(renderOrderCard)}</div>
            )}
          </section>
        )}

        {/* Cancelled Orders Section */}
        {(sectionFilter === 'all' || sectionFilter === 'cancelled') && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-border-warm pb-2">
              <XCircle className="h-4 w-4 text-status-danger" />
              <h4 className="font-display text-xl font-semibold text-ink-primary">
                Cancelled Orders ({cancelledOrders.length})
              </h4>
              <span className="text-xs text-ink-muted">
                · Approved cancellation requests &amp; cancelled studio orders
              </span>
            </div>
            {cancelledOrders.length === 0 ? (
              <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
                No cancelled orders.
              </Card>
            ) : (
              <div className="space-y-4">{cancelledOrders.map(renderOrderCard)}</div>
            )}
          </section>
        )}
      </div>

      {/* Warning Confirmation Modal When Changing Status Out of Delivered */}
      <ConfirmDialog
        open={Boolean(deliveredWarningTarget)}
        onClose={() => {
          if (deliveredWarningTarget) {
            setStatusDrafts((prev) => {
              const next = { ...prev };
              delete next[deliveredWarningTarget.order.id];
              return next;
            });
          }
          setDeliveredWarningTarget(null);
        }}
        onConfirm={() => {
          if (!deliveredWarningTarget) return;
          void commitSaveOrderUpdate(
            deliveredWarningTarget.order,
            deliveredWarningTarget.nextStatus,
          );
        }}
        title="Product Status Is Already Delivered"
        message={
          deliveredWarningTarget
            ? `Order ${deliveredWarningTarget.order.orderNumber} (${deliveredWarningTarget.order.productSummary}) is already Delivered. Do you still want to change its status to "${ORDER_STATUS_LABELS[deliveredWarningTarget.nextStatus]}"?`
            : ''
        }
        cancelLabel="Keep as Delivered"
        confirmLabel="Yes, Change Status"
        danger
      />
    </div>
  );
}
