'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Flower2, LogIn, MapPin, MessageCircle, Palette } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  buildWhatsAppEnquiryUrl,
  STUDIO_ADDRESS,
  STUDIO_WHATSAPP_NUMBER,
} from '@art-glamour/shared';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Badge, Button, Card, Input, Select, Textarea, useToast } from '@/components/ui';
import { apiFetch } from '@/lib/apiClient';
import { useStorefront } from '@/lib/storefrontContext';

const inquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name'),
  mobile: z.string().trim().min(10, 'Enter a 10-digit WhatsApp/mobile number').max(15),
  craftType: z.string().min(1, 'Choose a craft category'),
  eventDate: z.string().trim().optional(),
  resinTone: z.string().min(1),
  brief: z
    .string()
    .trim()
    .min(12, 'Please share a brief description of your flowers, names, or size preferences'),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

export default function CustomOrdersPage() {
  const [submittedBrief, setSubmittedBrief] = useState<InquiryFormValues | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { pushToast } = useToast();
  const { customerUser } = useStorefront();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      craftType: 'varmala-preservation',
      resinTone: 'warm-cream-amber',
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const occasion = params.get('occasion');
    if (
      occasion === 'varmala-preservation' ||
      occasion === 'nameplate' ||
      occasion === 'platter-thali' ||
      occasion === 'jewellery' ||
      occasion === 'other-gift'
    ) {
      setValue('craftType', occasion);
    }
  }, [setValue]);

  const onSubmit = async (values: InquiryFormValues) => {
    setSubmitting(true);
    try {
      await apiFetch('/custom-inquiries', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      pushToast({
        tone: 'success',
        title: 'Enquiry Saved — Opening WhatsApp Step Ready',
        description: 'Tap the WhatsApp button below to discuss directly with the studio.',
      });
    } catch {
      pushToast({
        tone: 'info',
        title: 'Ready to Send on WhatsApp',
        description: 'Your brief is formatted—tap the WhatsApp button below to message the owner.',
      });
    } finally {
      setSubmittedBrief(values);
      setSubmitting(false);
    }
  };

  const whatsappUrl = submittedBrief
    ? buildWhatsAppEnquiryUrl(
        `Custom Order (${submittedBrief.craftType})`,
        `Name: ${submittedBrief.fullName} | Phone: ${submittedBrief.mobile} | Palette: ${submittedBrief.resinTone}${submittedBrief.eventDate ? ` | Event Date: ${submittedBrief.eventDate}` : ''} | Notes: ${submittedBrief.brief}`,
      )
    : buildWhatsAppEnquiryUrl('Custom Resin KeepSake');

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1">
        <section className="resin-pour-bg border-b border-border-warm py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Badge tone="orange">Bespoke Studio Commissions · WhatsApp {STUDIO_WHATSAPP_NUMBER}</Badge>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
              Commission a Custom Resin Keepsake
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Preserve wedding varmalas, anniversary roses, sacred mantras, or bespoke family
              nameplates in your preferred shade of warm cream, gloss white, and amber gold.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <Card tone="cream" className="space-y-5 p-6">
              <div className="flex items-center gap-2 text-resin-orange-text">
                <Flower2 className="h-5 w-5" />
                <h2 className="font-display text-2xl font-semibold text-ink-primary">
                  How Flower Preservation Works
                </h2>
              </div>
              <ol className="space-y-4 text-sm text-ink-secondary">
                <li>
                  <strong className="text-ink-primary">1. Share Keepsake Details:</strong> Fill in
                  your vision here or message us straight on WhatsApp ({STUDIO_WHATSAPP_NUMBER}).
                </li>
                <li>
                  <strong className="text-ink-primary">2. Safe Flower Dispatch Guide:</strong> We
                  share packing steps for your wedding garlands before you ship or drop off flowers.
                </li>
                <li>
                  <strong className="text-ink-primary">3. Confirm &amp; Track in My Orders:</strong>{' '}
                  After agreeing on WhatsApp, the owner adds your unique Order ID under your Gmail
                  account.
                </li>
              </ol>
              <div className="flex items-start gap-2 border-t border-border-warm pt-4 text-xs text-ink-secondary">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-resin-orange-text" />
                <span>{STUDIO_ADDRESS}</span>
              </div>
            </Card>

            <Card tone="outlined" className="p-6">
              <div className="flex items-center gap-2 text-resin-orange-text">
                <Palette className="h-5 w-5" />
                <h3 className="font-display text-xl font-semibold text-ink-primary">
                  Already See a Design You Like?
                </h3>
              </div>
              <p className="mt-2 text-sm text-ink-secondary">
                Check current studio prices on our shop showcase and click WhatsApp directly on any
                piece.
              </p>
              <Link href="/shop" className="mt-4 inline-block">
                <Button variant="secondary" size="sm">
                  Browse Showcase &amp; Prices
                </Button>
              </Link>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card tone="elevated" className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-ink-primary sm:text-3xl">
                  Custom Commission Enquiry
                </h2>
                <Badge tone="gold">WhatsApp Ready</Badge>
              </div>

              {!customerUser ? (
                <div className="mt-6 space-y-4 rounded-2xl border border-border-warm bg-cream/80 p-6">
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    Sign in with your Google account to unlock direct WhatsApp commission queries. You
                    can also reach our studio phone / WhatsApp line at{' '}
                    <strong>+91 {STUDIO_WHATSAPP_NUMBER}</strong>.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link href="/login">
                      <Button size="lg" leftIcon={<LogIn className="h-4 w-4" />}>
                        Sign In with Google for WhatsApp Query
                      </Button>
                    </Link>
                    <Link href="/shop">
                      <Button variant="secondary" size="lg">
                        Browse Showcase &amp; Prices
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : submittedBrief ? (
                <div className="mt-6 space-y-4 rounded-2xl border border-status-success/30 bg-status-success-bg/45 p-6">
                  <div className="flex items-center gap-2 text-status-success">
                    <CheckCircle2 className="h-5 w-5" />
                    <p className="font-semibold">Enquiry Prepared for {submittedBrief.fullName}</p>
                  </div>
                  <p className="text-sm text-ink-secondary">
                    Tap below to open your pre-filled brief directly inside our studio WhatsApp chat
                    to confirm sizing, pricing, and timeline.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                      <Button leftIcon={<MessageCircle className="h-4 w-4" />}>
                        Send Custom Brief on WhatsApp ({STUDIO_WHATSAPP_NUMBER})
                      </Button>
                    </a>
                    <Button variant="secondary" size="md" onClick={() => setSubmittedBrief(null)}>
                      Edit Details
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id="cust-name"
                      label="Your Name *"
                      placeholder="e.g., Kanchan Sharma"
                      error={errors.fullName?.message}
                      {...register('fullName')}
                    />
                    <Input
                      id="cust-mobile"
                      label="WhatsApp / Mobile Number *"
                      placeholder="+91 98XXXXXXXX"
                      error={errors.mobile?.message}
                      {...register('mobile')}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                      id="cust-type"
                      label="Creation Category *"
                      error={errors.craftType?.message}
                      {...register('craftType')}
                    >
                      <option value="varmala-preservation">Wedding Varmala / Bouquet Preservation</option>
                      <option value="nameplate">Custom Home or Desk Nameplate</option>
                      <option value="platter-thali">Engagement Ring Platter / Pooja Thali</option>
                      <option value="jewellery">Custom Resin Bangles / Earrings</option>
                      <option value="other-gift">Keychains &amp; Personalized Gifts</option>
                    </Select>

                    <Input
                      id="cust-date"
                      label="Ceremony / Gift Date (Optional)"
                      placeholder="e.g., 24 November 2026"
                      {...register('eventDate')}
                    />
                  </div>

                  <Select
                    id="cust-tone"
                    label="Preferred Resin Palette"
                    {...register('resinTone')}
                  >
                    <option value="warm-cream-amber">Warm Ivory Cream + Translucent Amber + Gold Leaf</option>
                    <option value="pure-white-gold">Gloss Porcelain White + Pearl + Champagne Gold</option>
                    <option value="blush-floral">Soft Blush Tint + Pressed Botanicals</option>
                    <option value="amber-crystal">Amber Orange Crystal Halo</option>
                  </Select>

                  <Textarea
                    id="cust-brief"
                    label="Describe Your Keepsake Vision *"
                    placeholder="Mention names/mantras to include, approximate size, or flower details..."
                    error={errors.brief?.message}
                    {...register('brief')}
                  />

                  <Button type="submit" size="lg" loading={submitting} leftIcon={<MessageCircle className="h-4 w-4" />}>
                    Prepare WhatsApp Enquiry
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
