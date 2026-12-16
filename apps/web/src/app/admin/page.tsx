'use client';

import { ExternalLink, LogOut, Package, ShieldCheck, ShoppingBag, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { formatInrFromPaise } from '@art-glamour/shared';
import { AdminAuditPanel, type AdminAuditLogRow } from '@/components/admin/AdminAuditPanel';
import {
  AdminCancellationsPanel,
  type AdminCancellationRow,
} from '@/components/admin/AdminCancellationsPanel';
import { AdminCustomersPanel, type AdminCustomerRow } from '@/components/admin/AdminCustomersPanel';
import { AdminInquiriesPanel, type AdminInquiryRow } from '@/components/admin/AdminInquiriesPanel';
import {
  AdminOrdersPanel,
  type AdminOrderRow,
  type RegisteredCustomerOption,
} from '@/components/admin/AdminOrdersPanel';
import {
  AdminProductsPanel,
  type AdminCategoryOption,
  type AdminProductRow,
} from '@/components/admin/AdminProductsPanel';
import { AdminShowcasePanel, type AdminShowcaseRow } from '@/components/admin/AdminShowcasePanel';
import { Badge, BrandLogo, Button, Card, SkeletonBlock, useToast } from '@/components/ui';
import { apiFetch, ApiRequestError, type AuthUserSummary } from '@/lib/apiClient';
import { ThemeToggle } from '@/lib/themeContext';

type AdminTab =
  | 'products'
  | 'orders'
  | 'cancellations'
  | 'customers'
  | 'showcase'
  | 'inquiries'
  | 'audit';

interface OverviewMetrics {
  totalOrders: number;
  pendingOrders: number;
  pendingCancellations: number;
  productCount: number;
  confirmedSalesPaise: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { pushToast } = useToast();

  const [adminUser, setAdminUser] = useState<AuthUserSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('products');

  const [metrics, setMetrics] = useState<OverviewMetrics>({
    totalOrders: 0,
    pendingOrders: 0,
    pendingCancellations: 0,
    productCount: 0,
    confirmedSalesPaise: 0,
  });
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [categories, setCategories] = useState<AdminCategoryOption[]>([]);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [registeredAccounts, setRegisteredAccounts] = useState<RegisteredCustomerOption[]>([]);
  const [cancellations, setCancellations] = useState<AdminCancellationRow[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [showcaseItems, setShowcaseItems] = useState<AdminShowcaseRow[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([]);

  const loadDashboardData = useCallback(async () => {
    try {
      const me = await apiFetch<{ user: AuthUserSummary }>('/auth/admin/me');
      setAdminUser(me.user);

      const [overviewRes, prodRes, ordRes, cancelRes] = await Promise.all([
        apiFetch<{ metrics: OverviewMetrics }>('/admin/overview'),
        apiFetch<{ items: AdminProductRow[]; categories: AdminCategoryOption[] }>('/admin/products'),
        apiFetch<{ items: AdminOrderRow[]; registeredAccounts?: RegisteredCustomerOption[] }>(
          '/admin/orders',
        ),
        apiFetch<{ items: AdminCancellationRow[] }>('/admin/cancellations'),
      ]);

      setMetrics(overviewRes.metrics);
      setProducts(prodRes.items ?? []);
      setCategories(prodRes.categories ?? []);
      setOrders(ordRes.items ?? []);
      setRegisteredAccounts(ordRes.registeredAccounts ?? []);
      setCancellations(cancelRes.items ?? []);
      setLoading(false);

      const [custRes, showcaseRes, inqRes, auditRes] = await Promise.all([
        apiFetch<{ items: AdminCustomerRow[] }>('/admin/customers'),
        apiFetch<{ items: AdminShowcaseRow[] }>('/admin/testimonials'),
        apiFetch<{ items: AdminInquiryRow[] }>('/admin/inquiries'),
        apiFetch<{ items: AdminAuditLogRow[] }>('/admin/audit-logs'),
      ]);

      setCustomers(custRes.items ?? []);
      setShowcaseItems(showcaseRes.items ?? []);
      setInquiries(inqRes.items ?? []);
      setAuditLogs(auditRes.items ?? []);
    } catch (err) {
      if (err instanceof ApiRequestError && (err.statusCode === 401 || err.statusCode === 403)) {
        router.replace('/admin/login');
        return;
      }
      pushToast({
        tone: 'error',
        title: 'Failed to load Admin Studio data',
        description: err instanceof Error ? err.message : 'Check API connectivity.',
      });
    } finally {
      setLoading(false);
    }
  }, [pushToast, router]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const handleAdminLogout = async () => {
    try {
      await apiFetch('/auth/admin/logout', { method: 'POST' });
    } finally {
      pushToast({ tone: 'info', title: 'Signed out of Studio Admin' });
      router.replace('/admin/login');
    }
  };

  if (loading || !adminUser) {
    return (
      <main className="min-h-screen bg-canvas p-8" aria-busy="true">
        <div className="mx-auto max-w-6xl space-y-4">
          <h1 className="sr-only">Art Glamour Studio Administration</h1>
          <SkeletonBlock className="h-12 w-64" />
          <SkeletonBlock className="h-32 w-full" />
          <SkeletonBlock className="h-64 w-full" />
        </div>
      </main>
    );
  }

  const activeOrderCount = orders.filter(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED',
  ).length;
  const completedOrderCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const cancelledOrderCount = orders.filter((o) => o.status === 'CANCELLED').length;

  return (
    <div className="min-h-screen bg-canvas">
      {/* Private Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border-warm bg-canvas/95 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <Badge tone="orange">Studio Admin</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden text-xs text-ink-secondary md:inline">
              Signed in as <strong>{adminUser.email}</strong>
            </span>
            <ThemeToggle />
            <Link href="/shop" target="_blank">
              <Button variant="secondary" size="sm" rightIcon={<ExternalLink className="h-3.5 w-3.5" />}>
                View Showcase
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<LogOut className="h-3.5 w-3.5" />}
              onClick={handleAdminLogout}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
              Studio Operations &amp; Showcase Control
            </h1>
            <p className="mt-1 text-xs text-ink-secondary">
              Manage catalogue prices, WhatsApp orders, delivery estimates, cancellation approvals, showcase stories, and security audit history.
            </p>
          </div>
        </div>

        {/* Metrics Overview */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card tone="elevated" className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Showcase Products
              </span>
              <ShoppingBag className="h-4 w-4 text-resin-orange-text" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold text-ink-primary">
              {metrics.productCount}
            </p>
          </Card>

          <Card tone="elevated" className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Orders
              </span>
              <Package className="h-4 w-4 text-resin-orange-text" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold text-ink-primary">
              {orders.length}
            </p>
            <p className="mt-1 text-[11px] text-ink-muted">
              {activeOrderCount} active · {completedOrderCount} delivered · {cancelledOrderCount} cancelled
            </p>
          </Card>

          <Card tone="elevated" className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Pending Cancellations
              </span>
              <XCircle className="h-4 w-4 text-resin-orange-text" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold text-ink-primary">
              {metrics.pendingCancellations}
            </p>
          </Card>

          <Card tone="cream" className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Active Order Total
              </span>
              <ShieldCheck className="h-4 w-4 text-resin-orange-text" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-resin-orange-text tabular-nums-inr">
              {formatInrFromPaise(metrics.confirmedSalesPaise)}
            </p>
          </Card>
        </section>

        {/* Admin Workspace Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border-warm pb-4" role="tablist">
          {(
            [
              { id: 'products', label: `Products & Prices (${products.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
              {
                id: 'cancellations',
                label: `Cancellation Requests (${metrics.pendingCancellations} pending)`,
              },
              { id: 'customers', label: `Customers (${customers.length})` },
              { id: 'showcase', label: `Showcase & Videos (${showcaseItems.length})` },
              {
                id: 'inquiries',
                label: `Custom Enquiries (${inquiries.filter((i) => i.status === 'NEW').length} new)`,
              },
              { id: 'audit', label: `Audit History (${auditLogs.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all sm:px-5 sm:text-sm sm:font-medium ${
                activeTab === tab.id
                  ? 'bg-resin-orange text-white shadow-warm'
                  : 'border border-border-warm bg-cream text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'products' && (
          <AdminProductsPanel
            products={products}
            categories={categories}
            onRefresh={loadDashboardData}
          />
        )}

        {activeTab === 'orders' && (
          <AdminOrdersPanel
            orders={orders}
            products={products}
            registeredAccounts={registeredAccounts}
            onRefresh={loadDashboardData}
          />
        )}

        {activeTab === 'cancellations' && (
          <AdminCancellationsPanel
            requests={cancellations}
            onRefresh={loadDashboardData}
          />
        )}

        {activeTab === 'customers' && <AdminCustomersPanel customers={customers} />}

        {activeTab === 'showcase' && (
          <AdminShowcasePanel
            items={showcaseItems}
            products={products}
            onRefresh={loadDashboardData}
          />
        )}

        {activeTab === 'inquiries' && (
          <AdminInquiriesPanel inquiries={inquiries} onRefresh={loadDashboardData} />
        )}

        {activeTab === 'audit' && <AdminAuditPanel logs={auditLogs} />}
      </main>
    </div>
  );
}
