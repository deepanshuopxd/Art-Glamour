'use client';

import { Edit3, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { formatInrFromPaise } from '@art-glamour/shared';
import { Badge, Button, Card, Input, Modal, Select, Textarea, useToast } from '@/components/ui';
import { apiFetch, ApiRequestError } from '@/lib/apiClient';
import { uploadStudioMediaFile } from '@/lib/mediaUpload';

export interface AdminCategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface AdminProductRow {
  id: string;
  slug: string;
  sku: string;
  title: string;
  categoryId: string;
  categoryName: string;
  basePricePaise: number;
  availability: 'READY_TO_SHIP' | 'MADE_TO_ORDER';
  customizable: boolean;
  craftWindow: string;
  shortDescription: string;
  fullDescription: string;
  primaryImageUrl: string;
  galleryUrls?: string[];
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  isFeatured: boolean;
  isBestSeller: boolean;
}

interface AdminProductsPanelProps {
  products: AdminProductRow[];
  categories: AdminCategoryOption[];
  onRefresh: () => Promise<void>;
}

const STUDIO_SAMPLE_IMAGES = [
  { label: 'Bridal Varmala Frame', url: '/images/products/resin-varmala-bridal-frame.jpg' },
  { label: 'Shivalaya Home Nameplate', url: '/images/products/resin-shiva-home-nameplate.jpg' },
  { label: 'Floral Desk Nameplate', url: '/images/products/resin-desk-nameplate-floral.jpg' },
  { label: 'Rose Bouquet Frame', url: '/images/products/resin-rose-bouquet-frame.jpg' },
  { label: 'Engagement Ring Platter', url: '/images/products/resin-engagement-ring-platter.jpg' },
  { label: 'Ganesha Pooja Thali', url: '/images/products/resin-ganesha-pooja-thali.jpg' },
  { label: 'Pooja Tilak Thali', url: '/images/products/resin-pooja-tilak-thali.jpg' },
  { label: 'Amber Gold Bangles', url: '/images/products/resin-amber-gold-bangles.jpg' },
  { label: 'Floral Resin Earrings', url: '/images/products/resin-floral-earrings.jpg' },
];

export function AdminProductsPanel({
  products,
  categories,
  onRefresh,
}: AdminProductsPanelProps) {
  const { pushToast } = useToast();
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(null);
  const [busySave, setBusySave] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priceRupees, setPriceRupees] = useState('2999');
  const [availability, setAvailability] = useState<'READY_TO_SHIP' | 'MADE_TO_ORDER'>('MADE_TO_ORDER');
  const [status, setStatus] = useState<'DRAFT' | 'ACTIVE' | 'ARCHIVED'>('ACTIVE');
  const [customizable, setCustomizable] = useState(true);
  const [craftWindow, setCraftWindow] = useState('Typically 10–14 days crafting');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [primaryImageUrl, setPrimaryImageUrl] = useState(STUDIO_SAMPLE_IMAGES[0]!.url);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [galleryInputUrl, setGalleryInputUrl] = useState('');

  const openCreateModal = () => {
    setEditingProduct(null);
    setTitle('');
    setCategoryId(categories[0]?.id ?? '');
    setPriceRupees('2999');
    setAvailability('MADE_TO_ORDER');
    setStatus('ACTIVE');
    setCustomizable(true);
    setCraftWindow('Typically 10–14 days crafting');
    setShortDescription('');
    setFullDescription('');
    setPrimaryImageUrl(STUDIO_SAMPLE_IMAGES[0]!.url);
    setGalleryUrls([]);
    setGalleryInputUrl('');
    setModalOpen(true);
  };

  const openEditModal = (p: AdminProductRow) => {
    setEditingProduct(p);
    setTitle(p.title);
    setCategoryId(p.categoryId);
    setPriceRupees(String(Math.round(p.basePricePaise / 100)));
    setAvailability(p.availability);
    setStatus(p.status);
    setCustomizable(p.customizable);
    setCraftWindow(p.craftWindow);
    setShortDescription(p.shortDescription);
    setFullDescription(p.fullDescription);
    setPrimaryImageUrl(p.primaryImageUrl);
    setGalleryUrls(p.galleryUrls ?? []);
    setGalleryInputUrl('');
    setModalOpen(true);
  };

  const handleQuickPriceUpdate = async (p: AdminProductRow) => {
    const raw = priceDrafts[p.id];
    const rupees = Number(raw);
    if (!Number.isFinite(rupees) || rupees < 1) {
      pushToast({ tone: 'warning', title: 'Enter a valid price in INR (at least ₹1)' });
      return;
    }

    try {
      setSavingPriceId(p.id);
      await apiFetch(`/admin/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ basePricePaise: Math.round(rupees * 100) }),
      });
      pushToast({
        tone: 'success',
        title: 'Price Updated Live',
        description: `${p.title} is now ${formatInrFromPaise(Math.round(rupees * 100))}`,
      });
      setPriceDrafts((prev) => {
        const next = { ...prev };
        delete next[p.id];
        return next;
      });
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Price update failed',
        description: err instanceof ApiRequestError ? err.message : 'Unable to save price.',
      });
    } finally {
      setSavingPriceId(null);
    }
  };

  const handleMediaUpload = async (file: File, target: 'primary' | 'gallery' = 'primary') => {
    try {
      setUploadingImg(true);
      const publicUrl = await uploadStudioMediaFile(file);
      if (target === 'primary') {
        setPrimaryImageUrl(publicUrl);
      } else {
        setGalleryUrls((prev) => Array.from(new Set([...prev, publicUrl])).slice(0, 6));
      }
      pushToast({ tone: 'success', title: 'Image uploaded to art-glamour-media' });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Ensure valid image & Storage key.',
      });
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    const rupeesNum = Number(priceRupees);
    if (!Number.isFinite(rupeesNum) || rupeesNum < 1) {
      pushToast({ tone: 'warning', title: 'Price must be at least ₹1' });
      return;
    }

    const payload = {
      title: title.trim(),
      categoryId,
      basePricePaise: Math.round(rupeesNum * 100),
      availability,
      status,
      customizable,
      craftWindow: craftWindow.trim(),
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      primaryImageUrl: primaryImageUrl.trim(),
      galleryUrls,
    };

    try {
      setBusySave(true);
      if (editingProduct) {
        await apiFetch(`/admin/products/${editingProduct.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        pushToast({ tone: 'success', title: 'Product updated' });
      } else {
        await apiFetch('/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        pushToast({ tone: 'success', title: 'Product added to showcase' });
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Could not save product',
        description: err instanceof ApiRequestError ? err.message : 'Check fields and retry.',
      });
    } finally {
      setBusySave(false);
    }
  };

  const handleArchiveProduct = async (p: AdminProductRow) => {
    try {
      await apiFetch(`/admin/products/${p.id}`, { method: 'DELETE' });
      pushToast({ tone: 'info', title: `Archived ${p.title}` });
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Archive failed',
        description: err instanceof ApiRequestError ? err.message : 'Unable to archive.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink-primary">
            Products &amp; Demand Pricing ({products.length})
          </h2>
          <p className="text-xs text-ink-secondary">
            Prices updated here appear immediately on the customer Shop &amp; product showcase pages.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
          Add New Product
        </Button>
      </div>

      <div className="grid gap-4">
        {products.map((p) => {
          const currentRupees = Math.round(p.basePricePaise / 100);
          const draftVal = priceDrafts[p.id] ?? String(currentRupees);
          const priceChanged = Number(draftVal) !== currentRupees;

          return (
            <Card key={p.id} tone="elevated" className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-border-warm bg-cream">
                    <Image
                      src={p.primaryImageUrl}
                      alt={p.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={p.status === 'ACTIVE' ? 'success' : 'warning'}>{p.status}</Badge>
                      <Badge tone="cream">{p.categoryName}</Badge>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-ink-primary">
                      {p.title}
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      Current price: <strong className="font-mono">{formatInrFromPaise(p.basePricePaise)}</strong> · {p.craftWindow}
                    </p>
                  </div>
                </div>

                {/* Inline Demand Price Control + Edit/Archive */}
                <div className="flex flex-wrap items-end gap-2">
                  <div className="w-32">
                    <label htmlFor={`price-${p.id}`} className="mb-1 block text-[11px] font-medium text-ink-muted">
                      Update INR Price (₹)
                    </label>
                    <input
                      id={`price-${p.id}`}
                      type="number"
                      min={1}
                      value={draftVal}
                      onChange={(e) =>
                        setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      className="h-9 w-full rounded-xl border border-border-warm bg-surface px-3 font-mono text-sm text-ink-primary focus:border-resin-orange focus:outline-none"
                    />
                  </div>
                  <Button
                    size="sm"
                    disabled={!priceChanged}
                    loading={savingPriceId === p.id}
                    leftIcon={<Save className="h-3.5 w-3.5" />}
                    onClick={() => handleQuickPriceUpdate(p)}
                  >
                    Save Price
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                    onClick={() => openEditModal(p)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Archive ${p.title}`}
                    onClick={() => handleArchiveProduct(p)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-status-danger" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? 'Edit Handmade Product' : 'Add New Handmade Product'}
        subtitle="Changes publish directly to the live customer showcase."
      >
        <form onSubmit={handleSaveProduct} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <Input
            id="prod-title"
            label="Product Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              id="prod-cat"
              label="Category *"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            <Input
              id="prod-price"
              type="number"
              min={1}
              label="Studio Price (INR ₹) *"
              value={priceRupees}
              onChange={(e) => setPriceRupees(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              id="prod-avail"
              label="Availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as 'READY_TO_SHIP' | 'MADE_TO_ORDER')}
            >
              <option value="MADE_TO_ORDER">Made to Order</option>
              <option value="READY_TO_SHIP">Ready to Dispatch</option>
            </Select>

            <Select
              id="prod-status"
              label="Visibility"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'ACTIVE' | 'ARCHIVED')}
            >
              <option value="ACTIVE">Active (Shown on Shop)</option>
              <option value="DRAFT">Draft (Hidden)</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
          </div>

          <Input
            id="prod-craft-window"
            label="Craft Timeline Note"
            value={craftWindow}
            onChange={(e) => setCraftWindow(e.target.value)}
            required
          />

          <div className="space-y-2">
            <Input
              id="prod-img"
              label="Primary Image URL (/images/products/... or Supabase Storage URL) *"
              value={primaryImageUrl}
              onChange={(e) => setPrimaryImageUrl(e.target.value)}
              required
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-xs font-medium text-ink-primary hover:bg-cream-deep">
                <Upload className="h-3.5 w-3.5 text-resin-orange-text" />
                <span>{uploadingImg ? 'Uploading...' : 'Upload to Supabase Storage'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleMediaUpload(f, 'primary');
                  }}
                />
              </label>
              <select
                aria-label="Choose studio image preset"
                className="h-8 rounded-xl border border-border-warm bg-surface px-2 text-xs text-ink-secondary"
                value=""
                onChange={(e) => {
                  if (e.target.value) setPrimaryImageUrl(e.target.value);
                }}
              >
                <option value="">Or pick studio image...</option>
                {STUDIO_SAMPLE_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-border-warm bg-cream/60 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink-primary">
                Additional Gallery Angles ({galleryUrls.length}/6)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-border-warm bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-primary hover:bg-cream">
                <Upload className="h-3 w-3 text-resin-orange-text" />
                Add Angle Photo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleMediaUpload(f, 'gallery');
                  }}
                />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={galleryInputUrl}
                onChange={(e) => setGalleryInputUrl(e.target.value)}
                placeholder="Paste /images/... or https:// URL to add gallery image"
                className="h-8 flex-1 rounded-xl border border-border-warm bg-surface px-2.5 text-xs text-ink-primary"
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  const trimmed = galleryInputUrl.trim();
                  if (!trimmed) return;
                  setGalleryUrls((prev) => Array.from(new Set([...prev, trimmed])).slice(0, 6));
                  setGalleryInputUrl('');
                }}
              >
                Add
              </Button>
            </div>
            {galleryUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {galleryUrls.map((url) => (
                  <div
                    key={url}
                    className="relative h-14 w-14 overflow-hidden rounded-xl border border-border-warm bg-surface"
                  >
                    <Image src={url} alt="Gallery angle" fill sizes="56px" className="object-cover" />
                    <button
                      type="button"
                      onClick={() => setGalleryUrls((prev) => prev.filter((item) => item !== url))}
                      aria-label="Remove gallery photo"
                      className="absolute right-0.5 top-0.5 rounded-full bg-canvas/90 p-0.5 text-ink-primary shadow-sm"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Input
            id="prod-short"
            label="Short Summary *"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            required
          />

          <Textarea
            id="prod-full"
            label="Full Description *"
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            required
          />

          <label className="flex items-center gap-2 text-sm text-ink-primary">
            <input
              type="checkbox"
              checked={customizable}
              onChange={(e) => setCustomizable(e.target.checked)}
              className="h-4 w-4 accent-resin-orange"
            />
            Customizable on WhatsApp
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busySave}>
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
