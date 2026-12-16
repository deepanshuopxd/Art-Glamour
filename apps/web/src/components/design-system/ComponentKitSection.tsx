'use client';

import { Sparkles, Check, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  ProductCardSkeleton,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';

export function ComponentKitSection() {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showErrorPreview, setShowErrorPreview] = useState(true);
  const { pushToast } = useToast();

  return (
    <section className="space-y-8">
      <div>
        <Badge tone="orange">02 · Reusable UI Component Kit</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
          Interactive Primitives &amp; States
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
          Every button, input, dialog, toast notification, loading skeleton, empty state, and error
          boundary built once and shared across customer and admin screens.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Buttons & Badges */}
        <Card tone="elevated" className="space-y-6 p-6">
          <div>
            <h3 className="font-display text-xl font-semibold">Buttons &amp; Interaction States</h3>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="primary" leftIcon={<Sparkles className="h-4 w-4" />}>
                Primary Action
              </Button>
              <Button variant="secondary">Cream Secondary</Button>
              <Button variant="outline">Amber Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Reject / Danger</Button>
              <Button loading>Saving...</Button>
            </div>
          </div>

          <div className="border-t border-border-warm pt-5">
            <h3 className="font-display text-xl font-semibold">Status &amp; Semantic Badges</h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <Badge tone="orange">Handcrafting in Studio</Badge>
              <Badge tone="gold">Custom Keepsake</Badge>
              <Badge tone="success">
                <Check className="h-3.5 w-3.5" /> Payment Verified
              </Badge>
              <Badge tone="warning">
                <AlertTriangle className="h-3.5 w-3.5" /> Cancellation Pending
              </Badge>
              <Badge tone="danger">Rejected</Badge>
              <Badge tone="cream">Ready to Ship</Badge>
            </div>
          </div>

          <div className="border-t border-border-warm pt-5">
            <h3 className="font-display text-xl font-semibold">Modals &amp; Toast Triggers</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
                Open Modal
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setConfirmOpen(true)}>
                Open Confirmation Dialog
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() =>
                  pushToast({
                    tone: 'success',
                    title: 'Studio Notification Preview',
                    description: 'Delivery estimate confirmed for your custom nameplate.',
                  })
                }
              >
                Trigger Toast
              </Button>
            </div>
          </div>
        </Card>

        {/* Form Controls */}
        <Card tone="elevated" className="space-y-4 p-6">
          <h3 className="font-display text-xl font-semibold">Accessible Form Controls</h3>
          <Input
            id="demo-name"
            label="Custom Nameplate Text"
            placeholder="e.g., Khadka Niwas"
            hint="Displayed in metallic gold vinyl beneath the top resin coat."
          />
          <Select id="demo-finish" label="Resin Base Tone">
            <option value="cream">Warm Ivory Cream + Gold Flakes</option>
            <option value="amber">Translucent Amber Orange</option>
            <option value="pearl">Gloss Porcelain White + Pearls</option>
          </Select>
          <Textarea
            id="demo-notes"
            label="Preservation Instructions"
            placeholder="Share wedding date, flower colors, or ribbon preference..."
            error="Sample validation state: please include at least 10 characters when requesting custom sizing."
          />
        </Card>
      </div>

      {/* Loading, Empty & Error States */}
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Loading Skeleton
          </p>
          <ProductCardSkeleton />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Empty State
          </p>
          <EmptyState
            title="Your Wishlist Is Empty"
            description="Save your favorite varmala frames, bangles, or pooja thalis while exploring."
            action={<Button size="sm">Browse Collections</Button>}
          />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Error State (Interactive Retry)
          </p>
          {showErrorPreview ? (
            <ErrorState
              description="Sample inline error recovery state with accessible retry trigger."
              onRetry={() => {
                setShowErrorPreview(false);
                pushToast({ tone: 'info', title: 'Retry triggered cleanly' });
              }}
            />
          ) : (
            <Card tone="cream" className="p-6 text-center">
              <p className="text-sm font-medium text-status-success">Recovered cleanly!</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => setShowErrorPreview(true)}
              >
                Reset Error Preview
              </Button>
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Studio Modal"
        subtitle="Keyboard Escape key and backdrop click supported."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button onClick={() => setModalOpen(false)}>Done</Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          Modals in Art Glamour follow the warm white &amp; cream container hierarchy with clear
          amber primary actions.
        </p>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() =>
          pushToast({
            tone: 'warning',
            title: 'Confirmation Dialog Accepted',
            description: 'Destructive or irreversible studio actions always confirm first.',
          })
        }
        title="Confirm Action?"
        message="This reusable confirmation dialog protects users and admins from accidental changes."
        confirmLabel="Yes, Confirm"
      />
    </section>
  );
}
