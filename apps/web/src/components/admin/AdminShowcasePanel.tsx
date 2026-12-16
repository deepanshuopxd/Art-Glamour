'use client';

import { Eye, EyeOff, Film, MessageSquareHeart, Plus, Star, Trash2, Upload } from 'lucide-react';
import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';
import { apiFetch, ApiRequestError } from '@/lib/apiClient';
import { uploadStudioMediaFile } from '@/lib/mediaUpload';
import type { AdminProductRow } from './AdminProductsPanel';

export interface AdminShowcaseRow {
  id: string;
  customerName: string;
  location: string | null;
  productId: string | null;
  quote: string;
  mediaUrl: string | null;
  mediaType: 'IMAGE' | 'VIDEO';
  rating: number;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  product?: { id: string; title: string; slug: string } | null;
}

interface AdminShowcasePanelProps {
  items: AdminShowcaseRow[];
  products: AdminProductRow[];
  onRefresh: () => Promise<void>;
}

export function AdminShowcasePanel({ items, products, onRefresh }: AdminShowcasePanelProps) {
  const { pushToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [mediaType, setMediaType] = useState<'IMAGE' | 'VIDEO'>('IMAGE');
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState('');
  const [productId, setProductId] = useState('');
  const [quote, setQuote] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [rating, setRating] = useState('5');
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openModalFor = (type: 'IMAGE' | 'VIDEO') => {
    setMediaType(type);
    setCustomerName('');
    setLocation('');
    setProductId('');
    setQuote('');
    setMediaUrl('');
    setRating('5');
    setIsPublished(true);
    setModalOpen(true);
  };

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      const url = await uploadStudioMediaFile(file);
      setMediaUrl(url);
      pushToast({ tone: 'success', title: 'Media uploaded to art-glamour-media' });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Media upload failed',
        description: err instanceof Error ? err.message : 'Check file type (.mp4, .webm, .jpg, .png, .webp).',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (mediaType === 'VIDEO' && !mediaUrl.trim()) {
      pushToast({ tone: 'warning', title: 'Upload or paste an MP4/WebM video URL for a Studio Video' });
      return;
    }

    try {
      setSaving(true);
      await apiFetch('/admin/testimonials', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim(),
          location: location.trim() || null,
          productId: productId || null,
          quote: quote.trim(),
          mediaUrl: mediaUrl.trim() || null,
          mediaType,
          rating: Number(rating) || 5,
          isPublished,
        }),
      });
      pushToast({
        tone: 'success',
        title: mediaType === 'VIDEO' ? 'Studio Video Added' : 'Customer Story Added',
        description: isPublished ? 'Now live on your Homepage.' : 'Saved as hidden draft.',
      });
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Unable to save showcase item',
        description: err instanceof ApiRequestError ? err.message : 'Please check all fields.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: AdminShowcaseRow) => {
    try {
      setBusyId(item.id);
      await apiFetch(`/admin/testimonials/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      pushToast({
        tone: 'info',
        title: !item.isPublished ? 'Published to Homepage' : 'Hidden from Homepage',
      });
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Update failed',
        description: err instanceof ApiRequestError ? err.message : 'Unable to update.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: AdminShowcaseRow) => {
    try {
      setBusyId(item.id);
      await apiFetch(`/admin/testimonials/${item.id}`, { method: 'DELETE' });
      pushToast({ tone: 'info', title: 'Removed showcase entry' });
      await onRefresh();
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Delete failed',
        description: err instanceof ApiRequestError ? err.message : 'Unable to delete.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const videos = items.filter((i) => i.mediaType === 'VIDEO');
  const stories = items.filter((i) => i.mediaType === 'IMAGE');

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink-primary">
            Studio Craft Videos &amp; Customer Stories ({items.length})
          </h2>
          <p className="text-xs text-ink-secondary">
            Published entries replace the empty slots on your homepage automatically.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            leftIcon={<Film className="h-4 w-4" />}
            onClick={() => openModalFor('VIDEO')}
          >
            Add Craft Video
          </Button>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => openModalFor('IMAGE')}>
            Add Customer Story
          </Button>
        </div>
      </div>

      {/* Studio Craft Videos Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 border-b border-border-warm pb-2">
          <Film className="h-4 w-4 text-resin-orange-text" />
          <h3 className="font-display text-xl font-semibold text-ink-primary">
            Studio Craft Videos ({videos.length})
          </h3>
        </div>
        {videos.length === 0 ? (
          <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
            No studio pouring/demolding videos uploaded yet.
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {videos.map((v) => (
              <Card key={v.id} tone="elevated" className="space-y-3 p-4">
                {v.mediaUrl && (
                  <video
                    src={v.mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="aspect-video w-full rounded-xl bg-black/90 object-cover"
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone={v.isPublished ? 'success' : 'warning'}>
                      {v.isPublished ? 'Live on Home' : 'Draft'}
                    </Badge>
                    <h4 className="mt-1.5 font-display text-lg font-semibold text-ink-primary">
                      {v.customerName}
                    </h4>
                    <p className="mt-0.5 text-xs text-ink-secondary">{v.quote}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyId === v.id}
                      onClick={() => handleTogglePublish(v)}
                      aria-label={v.isPublished ? 'Hide video' : 'Publish video'}
                    >
                      {v.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busyId === v.id}
                      onClick={() => handleDelete(v)}
                      aria-label={`Delete ${v.customerName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-status-danger" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Customer Satisfaction Stories Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 border-b border-border-warm pb-2">
          <MessageSquareHeart className="h-4 w-4 text-resin-orange-text" />
          <h3 className="font-display text-xl font-semibold text-ink-primary">
            Customer Satisfaction Stories ({stories.length})
          </h3>
        </div>
        {stories.length === 0 ? (
          <Card tone="outlined" className="p-5 text-center text-xs text-ink-secondary">
            No customer stories published yet.
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {stories.map((s) => (
              <Card key={s.id} tone="elevated" className="flex gap-4 p-4">
                {s.mediaUrl && (
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border-warm bg-cream">
                    <Image
                      src={s.mediaUrl}
                      alt={s.customerName}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone={s.isPublished ? 'success' : 'warning'}>
                        {s.isPublished ? 'Live on Home' : 'Draft'}
                      </Badge>
                      <span className="inline-flex items-center gap-0.5 text-xs text-resin-gold">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {s.rating}/5
                      </span>
                    </div>
                    <h4 className="mt-1 font-display text-lg font-semibold text-ink-primary">
                      {s.customerName} {s.location ? `· ${s.location}` : ''}
                    </h4>
                    <p className="mt-1 text-xs text-ink-secondary">&ldquo;{s.quote}&rdquo;</p>
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyId === s.id}
                      onClick={() => handleTogglePublish(s)}
                    >
                      {s.isPublished ? 'Hide' : 'Publish'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busyId === s.id}
                      onClick={() => handleDelete(s)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-status-danger" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={mediaType === 'VIDEO' ? 'Upload Studio Craft Video' : 'Add Customer Satisfaction Story'}
        subtitle="Files upload directly to your art-glamour-media Supabase Storage bucket."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            id="sc-name"
            label={mediaType === 'VIDEO' ? 'Video Reel Title *' : 'Customer Name *'}
            placeholder={
              mediaType === 'VIDEO'
                ? 'e.g., Gold-Leaf Resin Bangle Demolding'
                : 'e.g., Priya & Arjun'
            }
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />

          {mediaType === 'IMAGE' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                id="sc-loc"
                label="City / Location"
                placeholder="e.g., Haldwani, Uttarakhand"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <Select
                id="sc-rating"
                label="Star Rating"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              >
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
              </Select>
            </div>
          )}

          <Select
            id="sc-prod"
            label="Related Catalog Product (Optional)"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          >
            <option value="">None</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>

          <div className="space-y-2">
            <Input
              id="sc-media"
              label={
                mediaType === 'VIDEO'
                  ? 'Video URL (.mp4 / .webm in Storage or https://) *'
                  : 'Photo URL (Optional — upload keepsake image)'
              }
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              required={mediaType === 'VIDEO'}
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-xs font-medium text-ink-primary hover:bg-cream-deep">
              <Upload className="h-3.5 w-3.5 text-resin-orange-text" />
              <span>
                {uploading
                  ? 'Uploading...'
                  : mediaType === 'VIDEO'
                    ? 'Upload MP4 / WebM Video'
                    : 'Upload Customer Keepsake Photo'}
              </span>
              <input
                type="file"
                accept={
                  mediaType === 'VIDEO'
                    ? 'video/mp4,video/webm'
                    : 'image/png,image/jpeg,image/webp'
                }
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUpload(f);
                }}
              />
            </label>
          </div>

          <Textarea
            id="sc-quote"
            label={mediaType === 'VIDEO' ? 'Studio Caption *' : 'Customer Feedback Quote *'}
            placeholder={
              mediaType === 'VIDEO'
                ? 'Describe the pouring stage or resin finish shown in this reel...'
                : 'Share the authentic message received from the customer...'
            }
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            required
          />

          <label className="flex items-center gap-2 text-xs font-medium text-ink-primary">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-resin-orange"
            />
            Publish immediately on Homepage
          </label>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Entry
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
