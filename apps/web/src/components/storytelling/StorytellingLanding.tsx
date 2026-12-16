'use client';

import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Award,
  Clock,
  Droplets,
  Film,
  Heart,
  Layers,
  MessageSquareHeart,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { STUDIO_WHATSAPP_NUMBER } from '@art-glamour/shared';
import { Badge, BrandLogo, Button, Card, EmptyState, Modal } from '@/components/ui';
import { CATALOG_PRODUCTS, type CatalogProduct } from '@/data/catalog';
import { apiFetch } from '@/lib/apiClient';
import { useStorefront } from '@/lib/storefrontContext';
import { Phone, Star } from 'lucide-react';

interface PublishedShowcaseItem {
  id: string;
  customerName: string;
  location: string | null;
  quote: string;
  mediaUrl: string | null;
  mediaType: 'IMAGE' | 'VIDEO';
  rating: number;
  product?: { slug: string; title: string } | null;
}

const STORY_CHAPTERS = [
  {
    step: '01',
    unlockTag: 'Chapter 01 Unlocked · The Moment',
    title: 'Before Petals Fade, Their Story Begins',
    craftNote: 'Intake & Archival Photography',
    description:
      'Every wedding varmala, birthday rose bouquet, and ceremonial keepsake arrives holding irreplaceable emotion. We catalog every bloom and ornament before preservation begins.',
    image: '/images/products/resin-varmala-bridal-frame.jpg',
    caption: 'Bridal Varmala & Chooda Three-Panel Frame',
  },
  {
    step: '02',
    unlockTag: 'Chapter 02 Unlocked · Preservation',
    title: 'Moisture Gently Drawn Out Over Weeks',
    craftNote: 'Fine Silica Curing & Color Lock',
    description:
      'Resin hates moisture. So petals are nestled patiently inside micro-silica crystals until every flower is crisp and naturally vibrant—ready to last decades without browning.',
    image: '/images/products/resin-rose-bouquet-frame.jpg',
    caption: 'Crimson Rose Bouquet Preservation Frame',
  },
  {
    step: '03',
    unlockTag: 'Chapter 03 Unlocked · The Pour',
    title: 'Layered Cream, Translucent Amber & Gold Leaf',
    craftNote: 'Multi-Stage Bubble-Free Casting',
    description:
      'We blend milky ivory pigments, warm amber-orange pours, genuine gold flakes, and mirror calligraphy layer by layer—torching away micro-bubbles between every cure.',
    image: '/images/products/resin-amber-gold-bangles.jpg',
    caption: 'Translucent Amber & Gold-Foil Resin Bangles',
  },
  {
    step: '04',
    unlockTag: 'Chapter 04 Unlocked · Heirloom Gloss',
    title: 'Mirror-Buffed, Inspected & Personally Scheduled',
    craftNote: 'Studio Finish & Honest ETA Confirmation',
    description:
      'Only after hand-sanding, mirror polishing, and inspecting the finished piece under studio light do we confirm your dispatch window directly with you.',
    image: '/images/products/resin-shiva-home-nameplate.jpg',
    caption: 'Shivalaya Ivory & Mirror-Gold Home Nameplate',
  },
];

const CRAFT_DISCIPLINES = [
  {
    title: 'Wedding Varmala & Bouquet Frames',
    description: 'Deep wooden shadowboxes preserving garlands, chooda bangles, and portraits forever.',
    image: '/images/products/resin-varmala-bridal-frame.jpg',
    href: '/shop?category=varmala-preservation',
  },
  {
    title: 'Custom Home & Desk Nameplates',
    description: 'Warm ivory & amber plaques adorned with pressed florals, mantras, and gold-mirror script.',
    image: '/images/products/resin-desk-nameplate-floral.jpg',
    href: '/shop?category=nameplates',
  },
  {
    title: 'Engagement Platters & Pooja Thalis',
    description: 'Scalloped pearl-rimmed ceremonial centerpieces lit with amber crystals and gold katoris.',
    image: '/images/products/resin-engagement-ring-platter.jpg',
    href: '/shop?category=platters-thalis',
  },
  {
    title: 'Botanical Resin Jewellery',
    description: 'Lightweight amber-gold bangles and filigree floral earrings handcrafted in small batches.',
    image: '/images/products/resin-floral-earrings.jpg',
    href: '/shop?category=jewellery',
  },
];

const RESIN_ALCHEMY_MOODS = [
  {
    id: 'cream-ivory',
    label: 'Warm Ivory Cream',
    swatches: ['#FAF3E8', '#FFFDF9', '#C89B3C'],
    narrative:
      'Soft milky resin pours that echo pearl borders and wedding silk—bringing calm sophistication to entrance nameplates and engagement platters.',
    image: '/images/products/resin-engagement-ring-platter.jpg',
    pieceName: 'Pearl-Halo Engagement Ring Platter',
  },
  {
    id: 'amber-honey',
    label: 'Sunlit Amber Orange',
    swatches: ['#E0742B', '#BF5012', '#E7C16B'],
    narrative:
      'Luminous honey-orange translucency that catches natural daylight across hand-poured bangles and festive pooja crystal rings.',
    image: '/images/products/resin-amber-gold-bangles.jpg',
    pieceName: 'Amber Honey & Gold-Foil Bangles',
  },
  {
    id: 'ceremonial-crystal',
    label: 'Gold Leaf & Crystal',
    swatches: ['#FFFDF9', '#FF8C42', '#DFB456'],
    narrative:
      'Rich amber crystal chips suspended around auspicious motifs and hand-gilded edges designed for sacred rituals and family milestones.',
    image: '/images/products/resin-pooja-tilak-thali.jpg',
    pieceName: 'Amber Crystal Ganesha Pooja Thali',
  },
];

export function StorytellingLanding() {
  const heroRef = useRef<HTMLElement>(null);
  const { customerUser } = useStorefront();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroLeftY = useTransform(heroScroll, [0, 1], [0, -48]);
  const heroRightY = useTransform(heroScroll, [0, 1], [0, 56]);
  const heroCenterScale = useTransform(heroScroll, [0, 1], [1, 1.06]);

  const [unlockedStep, setUnlockedStep] = useState(0);
  const [activeAlchemyId, setActiveAlchemyId] = useState(RESIN_ALCHEMY_MOODS[0].id);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [exhibitItem, setExhibitItem] = useState<CatalogProduct | null>(null);
  const [showcaseItems, setShowcaseItems] = useState<PublishedShowcaseItem[]>([]);

  useEffect(() => {
    apiFetch<{ items?: PublishedShowcaseItem[] }>('/testimonials')
      .then((res) => setShowcaseItems(res.items ?? []))
      .catch(() => {});
  }, []);

  const videoReels = showcaseItems.filter((item) => item.mediaType === 'VIDEO' && item.mediaUrl);
  const customerStories = showcaseItems.filter(
    (item) => item.mediaType === 'IMAGE' || !item.mediaUrl,
  );

  const activeAlchemy =
    RESIN_ALCHEMY_MOODS.find((m) => m.id === activeAlchemyId) ?? RESIN_ALCHEMY_MOODS[0];

  const topTrackItems = [...CATALOG_PRODUCTS.slice(0, 4), ...CATALOG_PRODUCTS.slice(0, 4)];
  const bottomTrackItems = [...CATALOG_PRODUCTS.slice(4, 8), ...CATALOG_PRODUCTS.slice(4, 8)];

  return (
    <div className="relative overflow-x-clip bg-canvas text-ink-primary">
      {/* Continuous Scroll Storytelling Progress Ribbon */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed left-0 right-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-resin-orange via-resin-orange-bright to-resin-gold"
        aria-hidden="true"
      />

      {/* SCENE 1: Full-Story Scroll-Parallax Hero (No Prices, No Bag Buttons) */}
      <section
        ref={heroRef}
        className="resin-pour-bg relative overflow-hidden border-b border-border-warm"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-resin-gold/40 bg-surface/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-resin-orange-text shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Art Glamour · Crafting Memories in Resin
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.06] text-ink-primary sm:text-6xl">
              Moments Fade.{' '}
              <span className="text-resin-orange-text">Hand-Poured Resin</span> Keeps Them Alive.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Scroll through the Art Glamour atelier story—where sacred wedding varmalas, celebratory
              roses, home blessings, and wearable gold-leaf resin pieces are sculpted into timeless
              keepsakes.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a href="#story-chapters">
                <Button size="lg" rightIcon={<ArrowDown className="h-4 w-4" />}>
                  Scroll to Unlock Story
                </Button>
              </a>
              <Link href="/shop">
                <Button variant="secondary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Explore Studio Collection
                </Button>
              </Link>
            </div>

            <p className="mt-7 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-resin-orange-bright" />
              Scroll down as new chapters and artworks glide across the gallery
            </p>
          </motion.div>

          {/* Floating Parallax Hero Trio */}
          <div className="relative lg:col-span-6">
            <div className="grid grid-cols-12 items-center gap-4">
              <motion.div
                style={{ y: heroLeftY }}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="col-span-6 overflow-hidden rounded-3xl border border-border-warm bg-surface p-2.5 shadow-warm-lg"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                  <Image
                    src="/images/products/resin-varmala-bridal-frame.jpg"
                    alt="Handcrafted 3-panel wedding varmala resin preservation frame"
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <p className="px-2 pb-1 pt-3 text-center text-xs font-semibold text-ink-primary">
                  Varmala Preservation
                </p>
              </motion.div>

              <motion.div
                style={{ y: heroRightY, scale: heroCenterScale }}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="col-span-6 space-y-4"
              >
                <div className="overflow-hidden rounded-3xl border border-border-warm bg-surface p-2.5 shadow-warm">
                  <div className="relative aspect-square overflow-hidden rounded-2xl">
                    <Image
                      src="/images/products/resin-pooja-tilak-thali.jpg"
                      alt="Amber crystal Ganesha pooja thali in cream resin"
                      fill
                      sizes="(max-width: 1024px) 45vw, 22vw"
                      className="object-cover"
                    />
                  </div>
                  <p className="px-2 pb-1 pt-2.5 text-center text-xs font-semibold text-ink-primary">
                    Ceremonial Pooja Thalis
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-3xl border border-resin-gold/35 bg-cream p-4 shadow-warm">
                  <BrandLogo size="sm" showWordmark={false} />
                  <div>
                    <p className="font-display text-lg font-semibold text-ink-primary">
                      Hand-Poured Studio
                    </p>
                    <p className="text-xs text-resin-orange-text">
                      Amber · Cream · Gold Foil
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 2: Scroll-Unlocked Storytelling Chapters (Alternating Left <-> Right Reveals) */}
      <section
        id="story-chapters"
        className="overflow-x-clip border-b border-border-warm bg-cream py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <Badge tone="gold">Scroll-Unlocked Narrative</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-5xl">
              Four Patient Chapters Behind Every Keepsake
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
              Keep scrolling to unlock each stage of the Art Glamour process—from fresh petals
              arriving at our table to their final glass-like resin seal.
            </p>
          </motion.div>

          <div className="mt-16 space-y-16">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const fromLeft = idx % 2 === 0;
              const isUnlocked = idx <= unlockedStep;
              return (
                <motion.div
                  key={chapter.step}
                  initial={{ opacity: 0, x: fromLeft ? -56 : 56 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  onViewportEnter={() =>
                    setUnlockedStep((prev) => Math.max(prev, idx))
                  }
                >
                  <Card
                    tone="elevated"
                    className="grid items-center gap-8 overflow-hidden p-5 sm:p-8 lg:grid-cols-12"
                  >
                    <div className={`lg:col-span-5 ${fromLeft ? 'lg:order-1' : 'lg:order-2'}`}>
                      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border-warm bg-cream">
                        <Image
                          src={chapter.image}
                          alt={chapter.caption}
                          fill
                          sizes="(max-width: 1024px) 92vw, 38vw"
                          className="object-cover"
                        />
                        <span className="absolute bottom-3 left-3 rounded-full border border-border-warm bg-canvas/90 px-3 py-1 text-[11px] font-semibold text-ink-primary backdrop-blur">
                          {chapter.caption}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`space-y-4 lg:col-span-7 ${
                        fromLeft ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Badge tone={isUnlocked ? 'orange' : 'cream'}>
                          {chapter.unlockTag}
                        </Badge>
                        <Badge tone="gold">{chapter.craftNote}</Badge>
                      </div>

                      <h3 className="font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
                        {chapter.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                        {chapter.description}
                      </p>

                      <div className="flex items-center gap-3 pt-2">
                        <span className="font-mono text-xs text-resin-orange-text">
                          STAGE {chapter.step} / 04
                        </span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-deep">
                          <motion.div
                            initial={{ width: '0%' }}
                            whileInView={{ width: `${(idx + 1) * 25}%` }}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{ duration: 0.75, delay: 0.15 }}
                            className="h-full rounded-full bg-gradient-to-r from-resin-orange to-resin-gold"
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SCENE 3: Left-to-Right Animated Display Tracks (Pure Visual Showcase — Zero Prices / Zero Add-to-Bag) */}
      <section
        id="craft-exhibition"
        className="overflow-hidden border-b border-border-warm bg-canvas py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
            >
              <Badge tone="orange">Works We Crafted</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-5xl">
                Gliding Studio Exhibition
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-ink-secondary sm:text-base">
                Every creation below is a genuine piece made at Art Glamour. Hover to pause or tap
                any piece to read the story behind its craft.
              </p>
            </motion.div>

            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                marqueePaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />
              }
              onClick={() => setMarqueePaused((p) => !p)}
            >
              {marqueePaused ? 'Resume Glide' : 'Pause Glide'}
            </Button>
          </div>
        </div>

        <div className={`marquee-group mt-12 space-y-6 ${marqueePaused ? '[&_*]:![animation-play-state:paused]' : ''}`}>
          {/* Track 1: Gliding Left-to-Right */}
          <div className="overflow-hidden">
            <div className="marquee-track-ltr gap-6 px-3">
              {topTrackItems.map((item, idx) => (
                <button
                  key={`ltr-${item.id}-${idx}`}
                  type="button"
                  onClick={() => setExhibitItem(item)}
                  className="group w-72 shrink-0 overflow-hidden rounded-3xl border border-border-warm bg-surface p-3 text-left shadow-warm transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-warm-lg sm:w-80"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-cream">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="320px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-2 pb-1.5 pt-3.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-resin-orange-text">
                      {item.categoryName}
                    </span>
                    <h3 className="mt-1 line-clamp-1 font-display text-xl font-semibold text-ink-primary">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">
                      {item.shortDescription}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Track 2: Gliding Right-to-Left */}
          <div className="overflow-hidden">
            <div className="marquee-track-rtl gap-6 px-3">
              {bottomTrackItems.map((item, idx) => (
                <button
                  key={`rtl-${item.id}-${idx}`}
                  type="button"
                  onClick={() => setExhibitItem(item)}
                  className="group w-72 shrink-0 overflow-hidden rounded-3xl border border-border-warm bg-cream p-3 text-left shadow-warm transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-warm-lg sm:w-80"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="320px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-2 pb-1.5 pt-3.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-resin-orange-text">
                      {item.categoryName}
                    </span>
                    <h3 className="mt-1 line-clamp-1 font-display text-xl font-semibold text-ink-primary">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">
                      {item.shortDescription}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 4: Interactive Resin Alchemy & Business Overview */}
      <section
        id="resin-alchemy"
        className="overflow-x-clip border-b border-border-warm bg-cream py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="space-y-5 lg:col-span-6"
            >
              <Badge tone="gold">Resin Alchemy</Badge>
              <h2 className="font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
                Signature Cream, Amber &amp; Gold Combinations
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                Tap a pigment story below to see how light moves through our handmade resin pours.
              </p>

              <div className="space-y-3">
                {RESIN_ALCHEMY_MOODS.map((mood) => {
                  const selected = mood.id === activeAlchemy.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => setActiveAlchemyId(mood.id)}
                      className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-resin-orange bg-surface shadow-warm-lg ring-1 ring-resin-orange'
                          : 'border-border-warm bg-canvas/75 hover:bg-surface'
                      }`}
                    >
                      <div>
                        <p className="font-display text-xl font-semibold text-ink-primary">
                          {mood.label}
                        </p>
                        <p className="mt-1 text-xs text-ink-secondary">{mood.pieceName}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {mood.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-6 w-6 rounded-full border border-border-warm shadow-sm"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeAlchemy.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card tone="elevated" className="overflow-hidden p-4 sm:p-6">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border-warm bg-cream">
                      <Image
                        src={activeAlchemy.image}
                        alt={activeAlchemy.pieceName}
                        fill
                        sizes="(max-width: 1024px) 92vw, 44vw"
                        className="object-cover"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-semibold text-ink-primary">
                      {activeAlchemy.pieceName}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {activeAlchemy.narrative}
                    </p>
                  </Card>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* What Art Glamour Creates (Clean Overview Grid — No Prices) */}
          <div className="mt-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <Badge tone="orange">What We Craft</Badge>
                <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-4xl">
                  Four Signature Art Forms
                </h2>
              </div>
              <Link href="/shop">
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Visit Full Studio Shop
                </Button>
              </Link>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CRAFT_DISCIPLINES.map((discipline, idx) => (
                <motion.div
                  key={discipline.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                >
                  <Link href={discipline.href} className="group block h-full">
                    <Card
                      tone="elevated"
                      className="flex h-full flex-col overflow-hidden p-3 transition-shadow hover:shadow-warm-lg"
                    >
                      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-cream">
                        <Image
                          src={discipline.image}
                          alt={discipline.title}
                          fill
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 23vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-2 pt-3.5">
                        <h3 className="font-display text-xl font-semibold text-ink-primary group-hover:text-resin-orange-text">
                          {discipline.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                          {discipline.description}
                        </p>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 5: Studio Promises, Video Reels & Customer Satisfaction Showcase */}
      <section className="bg-canvas py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Droplets,
                title: 'Zero Shortcuts',
                desc: 'Multi-week floral drying & slow resin lifts so pieces retain clarity for years.',
              },
              {
                icon: ShieldCheck,
                title: 'Studio WhatsApp Support',
                desc: `Reach our studio on +91 ${STUDIO_WHATSAPP_NUMBER}. Sign in with Google inside our shop to send direct product queries.`,
              },
              {
                icon: Clock,
                title: 'Honest Studio ETAs',
                desc: 'Delivery dates are confirmed by our artisan team—never guessed automatically.',
              },
              {
                icon: Award,
                title: 'Truly One-of-One',
                desc: 'Every petal, gold flake swirl, and nameplate inscription is composed by hand.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} tone="cream" className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-resin-apricot text-resin-orange-text">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.desc}</p>
                </Card>
              );
            })}
          </div>

          {/* Growth-Ready Videos & Customer Satisfaction */}
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <Card tone="cream" className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <Badge tone="orange">Behind the Pour — Video Reels</Badge>
                <Film className="h-5 w-5 text-resin-orange-text" />
              </div>
              <h3 className="mt-4 font-display text-3xl font-semibold text-ink-primary">
                Studio Craft Videos
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Resin-pouring, gold-leaf layering, and demolding reels directly from our Haldwani
                atelier.
              </p>
              <div className="mt-5">
                {videoReels.length === 0 ? (
                  <EmptyState
                    icon={<Film className="h-5 w-5" />}
                    title="Awaiting Studio Videos"
                    description="Your real pouring videos appear right here when uploaded from Studio Admin."
                  />
                ) : (
                  <div className="space-y-4">
                    {videoReels.slice(0, 3).map((reel) => (
                      <div
                        key={reel.id}
                        className="overflow-hidden rounded-2xl border border-border-warm bg-surface p-3"
                      >
                        <video
                          src={reel.mediaUrl ?? undefined}
                          controls
                          playsInline
                          preload="metadata"
                          className="aspect-video w-full rounded-xl bg-black/90 object-cover"
                        />
                        <div className="mt-3 px-1">
                          <h4 className="font-display text-lg font-semibold text-ink-primary">
                            {reel.customerName}
                          </h4>
                          <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                            {reel.quote}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card tone="cream" className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <Badge tone="gold">Verified Love — Customer Satisfaction</Badge>
                <MessageSquareHeart className="h-5 w-5 text-resin-orange-text" />
              </div>
              <h3 className="mt-4 font-display text-3xl font-semibold text-ink-primary">
                Customer Satisfaction Stories
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Real client feedback and unboxing keepsake photos published after delivery—never
                fabricated reviews.
              </p>
              <div className="mt-5">
                {customerStories.length === 0 ? (
                  <EmptyState
                    icon={<Heart className="h-5 w-5" />}
                    title="Ready for Customer Stories"
                    description="Genuine customer satisfaction showcases publish here once added from Studio Admin."
                  />
                ) : (
                  <div className="space-y-4">
                    {customerStories.slice(0, 4).map((story) => (
                      <div
                        key={story.id}
                        className="flex flex-col gap-3 rounded-2xl border border-border-warm bg-surface p-4 sm:flex-row"
                      >
                        {story.mediaUrl && (
                          <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-border-warm bg-cream sm:w-28">
                            <Image
                              src={story.mediaUrl}
                              alt={`${story.customerName} keepsake`}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h4 className="font-display text-lg font-semibold text-ink-primary">
                                {story.customerName}
                              </h4>
                              {story.location && (
                                <p className="text-[11px] text-ink-muted">{story.location}</p>
                              )}
                            </div>
                            <span
                              className="inline-flex items-center gap-0.5 text-resin-gold"
                              aria-label={`${story.rating} out of 5 stars`}
                            >
                              {Array.from({ length: Math.min(5, Math.max(1, story.rating)) }).map(
                                (_, i) => (
                                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                                ),
                              )}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                            &ldquo;{story.quote}&rdquo;
                          </p>
                          {story.product && (
                            <Link
                              href={`/products/${story.product.slug}`}
                              className="mt-1.5 inline-block text-[11px] font-semibold text-resin-orange-text hover:underline"
                            >
                              Crafted piece: {story.product.title} →
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Final Clean Invitation */}
          <Card tone="apricot" className="mt-14 p-8 text-center sm:p-12">
            <Layers className="mx-auto h-7 w-7 text-resin-orange-text" />
            <h2 className="mt-3 font-display text-3xl font-semibold text-ink-primary sm:text-5xl">
              Ready to Preserve Something Meaningful?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Explore all creations and live studio prices in our showcase. Sign in with your Google
              account to send direct product queries and view your orders.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border-warm bg-surface/90 px-4 py-2 text-xs font-semibold text-ink-primary shadow-sm">
              <Phone className="h-3.5 w-3.5 text-resin-orange-text" />
              <span>Studio WhatsApp Number: +91 {STUDIO_WHATSAPP_NUMBER}</span>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link href="/shop">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Explore Collection &amp; Prices
                </Button>
              </Link>
              <Link href={customerUser ? '/account' : '/login'}>
                <Button variant="secondary" size="lg">
                  {customerUser ? 'Go to My Orders' : 'Sign In with Google'}
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Pure Exhibition Lightbox Modal (No Pricing, No Bag CTA) */}
      <Modal
        open={Boolean(exhibitItem)}
        onClose={() => setExhibitItem(null)}
        title={exhibitItem?.title ?? ''}
        subtitle={exhibitItem?.categoryName}
        footer={
          <>
            <Button variant="secondary" onClick={() => setExhibitItem(null)}>
              Close Exhibition View
            </Button>
            {exhibitItem && (
              <Link href={`/products/${exhibitItem.slug}`}>
                <Button rightIcon={<ArrowRight className="h-4 w-4" />}>
                  View Full Piece in Shop
                </Button>
              </Link>
            )}
          </>
        }
      >
        {exhibitItem && (
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border-warm bg-cream">
              <Image
                src={exhibitItem.image}
                alt={exhibitItem.title}
                fill
                sizes="(max-width: 640px) 90vw, 480px"
                className="object-cover"
              />
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {exhibitItem.fullDescription}
            </p>
            <ul className="space-y-1.5 rounded-2xl bg-cream p-3.5 text-xs text-ink-primary">
              {exhibitItem.highlights.map((hl) => (
                <li key={hl} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-resin-orange-bright" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  );
}
