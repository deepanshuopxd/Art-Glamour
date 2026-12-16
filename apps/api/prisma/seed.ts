import { PrismaClient, ProductAvailability, ProductStatus, MediaType } from '@prisma/client';

const prisma = new PrismaClient();

const SEED_CATEGORIES = [
  {
    slug: 'varmala-preservation',
    name: 'Varmala & Floral Frames',
    tagline: 'Preserve wedding garlands & milestone bouquets in heirloom shadowboxes.',
    description: 'Moisture-cured wedding garlands, bridal memorabilia, and milestone floral bouquets preserved in clear resin.',
    imageUrl: '/images/products/resin-varmala-bridal-frame.jpg',
    badgeLabel: 'Bespoke Keepsakes',
    sortOrder: 1,
  },
  {
    slug: 'nameplates',
    name: 'Resin Nameplates',
    tagline: 'Sacred entrance plaques & floral desk nameplates cast in cream & gold leaf.',
    description: 'Hand-cast residential entrance plaques and botanical office desk nameplates.',
    imageUrl: '/images/products/resin-shiva-home-nameplate.jpg',
    badgeLabel: 'Custom Lettering',
    sortOrder: 2,
  },
  {
    slug: 'jewellery',
    name: 'Jewellery & Bangles',
    tagline: 'Translucent amber bangles and botanical bezel earrings for festive wear.',
    description: 'Wearable floral resin jewellery and gold-foil bangles crafted in small batches.',
    imageUrl: '/images/products/resin-amber-gold-bangles.jpg',
    badgeLabel: 'Wearable Resin Art',
    sortOrder: 3,
  },
  {
    slug: 'platters-thalis',
    name: 'Ring Platters & Pooja Thalis',
    tagline: 'Scalloped pearl-edged platters with Ganesha motifs & amber crystal accents.',
    description: 'Ceremonial engagement ring platters and scalloped festive pooja thalis.',
    imageUrl: '/images/products/resin-pooja-tilak-thali.jpg',
    badgeLabel: 'Ceremony Centerpieces',
    sortOrder: 4,
  },
  {
    slug: 'keychains-gifts',
    name: 'Keychains & Custom Gifts',
    tagline: 'Personalized alphabet keychains & small keepsake tokens (upcoming studio additions).',
    description: 'Upcoming handmade resin keychains and personalized gift tokens.',
    imageUrl: null,
    badgeLabel: 'Adding Soon',
    sortOrder: 5,
  },
  {
    slug: 'home-decor',
    name: 'Resin Home Decor',
    tagline: 'Coasters, serving trays & wall pieces cast in warm cream & amber resin.',
    description: 'Upcoming handmade resin home decor accents.',
    imageUrl: null,
    badgeLabel: 'Adding Soon',
    sortOrder: 6,
  },
];

const SEED_PRODUCTS = [
  {
    slug: 'royal-varmala-bridal-preservation-frame',
    sku: 'AG-VRM-001',
    categorySlug: 'varmala-preservation',
    title: 'Royal Varmala & Bridal Keepsake Frame',
    basePricePaise: 849900,
    availability: ProductAvailability.MADE_TO_ORDER,
    customizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    releaseOrder: 8,
    craftWindow: 'Studio estimate confirmed on order (typically 14–21 days)',
    shortDescription:
      'Three-panel wooden shadowbox preserving dual wedding garlands, pearl strands, chooda bangles, portraits, and gold couple lettering.',
    fullDescription:
      'Designed to protect your wedding varmala forever, this three-panel wooden frame suspends silica-dried wedding garlands, bridal bangles, central wedding jewelry, and two milestone couple portraits inside multi-layer crystal-clear resin with pearl borders.',
    imageUrl: '/images/products/resin-varmala-bridal-frame.jpg',
    highlights: [
      'Moisture-dried garland preservation',
      'Includes couple portrait bays & bangle mounts',
      'Anti-yellowing UV-stabilized resin finish',
    ],
    careInstructions: [
      'Display indoors away from prolonged direct afternoon sunlight.',
      'Wipe frame and resin face gently with a dry microfiber cloth.',
    ],
    variants: [
      { sku: 'AG-VRM-001-STD', label: 'Standard 18 × 24 inch Frame', priceDeltaPaise: 0 },
      { sku: 'AG-VRM-001-GRD', label: 'Grand 24 × 30 inch Frame', priceDeltaPaise: 250000 },
    ],
    customizationSchema: [
      { key: 'coupleNames', label: 'Couple Names (Gold Lettering)', placeholder: 'e.g., Kanchan & Asha', required: true, maxLength: 60 },
      { key: 'weddingDate', label: 'Wedding / Ceremony Date', placeholder: 'e.g., 12.05.2026', required: true, maxLength: 32 },
      { key: 'keepsakeNotes', label: 'Garland & Memorabilia Instructions', placeholder: 'Mention bangles, kaleere, or portrait orientation preferences...', required: false, maxLength: 300, multiline: true },
    ],
  },
  {
    slug: 'amber-crystal-ganesha-pooja-thali',
    sku: 'AG-THL-002',
    categorySlug: 'platters-thalis',
    title: 'Amber Crystal Ganesha Pooja & Tilak Thali',
    basePricePaise: 219900,
    availability: ProductAvailability.MADE_TO_ORDER,
    customizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    releaseOrder: 7,
    craftWindow: 'Studio estimate confirmed on order (typically 7–10 days)',
    shortDescription:
      'Scalloped ivory-cream resin platter ringed with hand-gilded gold leaf, two brass-look katoris, pearl floral clusters, and amber crystals.',
    fullDescription:
      'Hand-poured on a scalloped cream resin base, this auspicious thali pairs two integrated roli-chawal katoris with a central Ganesha emblem framed by golden amber crystal chips and pearl accents.',
    imageUrl: '/images/products/resin-pooja-tilak-thali.jpg',
    highlights: ['Two integrated roli-chawal katoris', 'Hand-placed amber crystal halo', 'Gold-trimmed scalloped edges'],
    careInstructions: ['Clean gently with a damp soft cloth after rituals; do not soak in water.'],
    variants: [
      { sku: 'AG-THL-002-10', label: '10-inch Scalloped Thali', priceDeltaPaise: 0 },
      { sku: 'AG-THL-002-12', label: '12-inch Festive Thali + Diya Slot', priceDeltaPaise: 45000 },
    ],
    customizationSchema: [
      { key: 'crystalAccent', label: 'Center Motif & Crystal Tone', placeholder: 'e.g., Amber Orange Crystals + Gold Ganesha', required: false, maxLength: 80 },
      { key: 'customLine', label: 'Optional Blessing or Family Name', placeholder: 'Leave blank for motif-only finish', required: false, maxLength: 60 },
    ],
  },
  {
    slug: 'pearl-halo-engagement-ring-platter',
    sku: 'AG-PLT-003',
    categorySlug: 'platters-thalis',
    title: 'Pearl-Halo Engagement Ring Platter',
    basePricePaise: 269900,
    availability: ProductAvailability.MADE_TO_ORDER,
    customizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    releaseOrder: 6,
    craftWindow: 'Studio estimate confirmed on order (typically 7–12 days)',
    shortDescription:
      'Geode-edge cream resin ring ceremony platter embellished with luminous pearls, Ganesha shloka, couple names, date, and twin hexagonal ring holders.',
    fullDescription:
      'Crafted for engagement ceremonies, this pearl-rimmed cream resin platter includes removable gold-flecked hexagonal ring holders, delicate Sanskrit shloka typography, and personalized couple names.',
    imageUrl: '/images/products/resin-engagement-ring-platter.jpg',
    highlights: ['Twin hexagonal resin ring holders', 'Custom couple names, shloka & date', 'Pearl-studded geode perimeter'],
    careInstructions: ['Store wrapped in the supplied soft butter-paper pouch after the ceremony.'],
    variants: [
      { sku: 'AG-PLT-003-12', label: '12-inch Ring Platter (2 Ring Holders)', priceDeltaPaise: 0 },
      { sku: 'AG-PLT-003-14', label: '14-inch Platter + Name Easel Stand', priceDeltaPaise: 50000 },
    ],
    customizationSchema: [
      { key: 'coupleNames', label: 'Couple Names', placeholder: 'e.g., Aishwarya & Lavlesh', required: true, maxLength: 60 },
      { key: 'ceremonyDate', label: 'Engagement Date', placeholder: 'e.g., 24th November 2026', required: true, maxLength: 40 },
    ],
  },
  {
    slug: 'shivalaya-gold-home-nameplate',
    sku: 'AG-NMP-004',
    categorySlug: 'nameplates',
    title: 'Shivalaya Ivory & Gold Home Nameplate',
    basePricePaise: 349900,
    availability: ProductAvailability.MADE_TO_ORDER,
    customizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    releaseOrder: 5,
    craftWindow: 'Studio estimate confirmed on order (typically 10–14 days)',
    shortDescription:
      'Luminous warm-ivory entrance plaque featuring gold mirror Shiva-Trishul artwork, pressed blossoms, pearls, and raised metallic family surname.',
    fullDescription:
      'Statement entrance nameplate poured on an archival ivory resin backing with gold-mirror acrylic Shiva & Trishul calligraphy, preserved cream flowers, pearls, and gold-leaf corner clusters.',
    imageUrl: '/images/products/resin-shiva-home-nameplate.jpg',
    highlights: ['3D gold-mirror acrylic lettering & Trishul motif', 'Pressed floral corner medallions & pearls', 'Includes concealed wall-mount hardware'],
    careInstructions: ['Suitable for covered residential entrances and foyers.'],
    variants: [
      { sku: 'AG-NMP-004-14', label: '14 × 14 inch Square Plaque', priceDeltaPaise: 0 },
      { sku: 'AG-NMP-004-16', label: '16 × 16 inch Grand Entrance Plaque', priceDeltaPaise: 70000 },
    ],
    customizationSchema: [
      { key: 'familyName', label: 'Family Name / House Name', placeholder: 'e.g., KHADKA NIWAS', required: true, maxLength: 50 },
      { key: 'headerMantra', label: 'Top Title & Mantra', placeholder: 'e.g., शिवालय / ॥ श्री शिवाय नमस्तुभ्यं ॥', required: false, maxLength: 90 },
    ],
  },
  {
    slug: 'botanical-cream-desk-nameplate',
    sku: 'AG-NMP-005',
    categorySlug: 'nameplates',
    title: 'Pressed Daisy & Gold-Flake Desk Nameplate',
    basePricePaise: 189900,
    availability: ProductAvailability.MADE_TO_ORDER,
    customizable: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    releaseOrder: 4,
    craftWindow: 'Studio estimate confirmed on order (typically 6–9 days)',
    shortDescription:
      'Freeform peach-cream resin desk nameplate resting on a clear gold-flake base with preserved purple and yellow daisies.',
    fullDescription:
      'An organic live-edge warm peach-cream resin plaque anchored into a sparkling gold-flake clear resin stand, decorated with real pressed daisies and personalized name + designation.',
    imageUrl: '/images/products/resin-desk-nameplate-floral.jpg',
    highlights: ['Freestanding gold-flake resin pedestal', 'Real pressed purple & golden daisies', 'Custom name and title/designation'],
    careInstructions: ['Keep on level indoor desk surfaces away from sharp stationery impacts.'],
    variants: [
      { sku: 'AG-NMP-005-STD', label: 'Standard Desk Size (9 × 5 inch)', priceDeltaPaise: 0 },
      { sku: 'AG-NMP-005-EXC', label: 'Executive Desk Size (11 × 6 inch)', priceDeltaPaise: 40000 },
    ],
    customizationSchema: [
      { key: 'personName', label: 'Full Name', placeholder: 'e.g., Mrs Anjana Pandey', required: true, maxLength: 45 },
      { key: 'designation', label: 'Designation / Subtitle', placeholder: 'e.g., Director', required: false, maxLength: 45 },
    ],
  },
  {
    slug: 'crimson-rose-bouquet-memory-frame',
    sku: 'AG-VRM-006',
    categorySlug: 'varmala-preservation',
    title: 'Crimson Rose Bouquet Memory Frame',
    basePricePaise: 399900,
    availability: ProductAvailability.MADE_TO_ORDER,
    customizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    releaseOrder: 3,
    craftWindow: 'Studio estimate confirmed on order (typically 12–18 days)',
    shortDescription:
      'Wooden shadowbox frame cradling preserved red roses tied with a satin ribbon, gold flakes, pearls, and bespoke occasion dates.',
    fullDescription:
      'Turn meaningful birthday, proposal, or anniversary roses into a permanent keepsake. Your preserved roses are tied with a satin bow and sealed inside shimmer-tinted resin with pearls and gold flakes.',
    imageUrl: '/images/products/resin-rose-bouquet-frame.jpg',
    highlights: ['Preserves milestone bouquets', 'Custom date & celebration heading', 'Satin ribbon, pearl & gold-leaf framing'],
    careInstructions: ['Avoid direct heat or damp bathroom walls.'],
    variants: [
      { sku: 'AG-VRM-006-10', label: '10 × 10 inch Wooden Frame', priceDeltaPaise: 0 },
      { sku: 'AG-VRM-006-12', label: '12 × 12 inch Deep Shadowbox', priceDeltaPaise: 80000 },
    ],
    customizationSchema: [
      { key: 'occasionHeading', label: 'Occasion Heading', placeholder: 'e.g., Happy Birthday', required: true, maxLength: 45 },
      { key: 'occasionDate', label: 'Date', placeholder: 'e.g., 30-10-24', required: true, maxLength: 24 },
    ],
  },
  {
    slug: 'amber-honey-gold-foil-bangles',
    sku: 'AG-JWL-007',
    categorySlug: 'jewellery',
    title: 'Amber Honey & Gold-Foil Resin Bangles (Set of 4)',
    basePricePaise: 129900,
    availability: ProductAvailability.READY_TO_SHIP,
    customizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    releaseOrder: 2,
    craftWindow: 'Standard sizes dispatch in 3–5 days; custom pours 7 days',
    shortDescription:
      'Sunlit translucent amber resin bangles swirled with delicate champagne-gold leaf for warm festive glow.',
    fullDescription:
      'Hand-cast in translucent honey-amber resin with suspended champagne gold flakes and hand-polished inner rims for comfortable all-day ethnic and festive wear.',
    imageUrl: '/images/products/resin-amber-gold-bangles.jpg',
    highlights: ['Lightweight skin-smooth inner rim', 'Available in Indian bangle sizes 2.2 to 2.8', 'Suspended champagne-gold leaf'],
    careInstructions: ['Remove before washing hands with harsh detergents or applying perfume directly.'],
    variants: [
      { sku: 'AG-JWL-007-22', label: 'Size 2.2 (Small)', priceDeltaPaise: 0 },
      { sku: 'AG-JWL-007-24', label: 'Size 2.4 (Medium)', priceDeltaPaise: 0 },
      { sku: 'AG-JWL-007-26', label: 'Size 2.6 (Large)', priceDeltaPaise: 0 },
      { sku: 'AG-JWL-007-28', label: 'Size 2.8 (XL)', priceDeltaPaise: 10000 },
    ],
    customizationSchema: [
      { key: 'floralOption', label: 'Optional Custom Foil / Petal Note', placeholder: 'e.g., Pure amber + gold leaf', required: false, maxLength: 100 },
    ],
  },
  {
    slug: 'blush-floral-filigree-resin-earrings',
    sku: 'AG-JWL-008',
    categorySlug: 'jewellery',
    title: 'Blush Floral & Gold-Foil Filigree Earrings',
    basePricePaise: 89900,
    availability: ProductAvailability.READY_TO_SHIP,
    customizable: false,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,
    releaseOrder: 1,
    craftWindow: 'Ready to ship — dispatches within 3–5 business days',
    shortDescription:
      'Antique gold-tone diamond bezel drops encapsulating dried cream & blush petals, gold flakes, and faceted pink crystal beads.',
    fullDescription:
      'Each diamond filigree bezel is hand-filled with preserved white baby’s breath, blush rose petals, and fine gold foil under dome-cured clear resin, finished with faceted pink bead tassels.',
    imageUrl: '/images/products/resin-floral-earrings.jpg',
    highlights: ['Real preserved micro-botanicals', 'Lightweight festive drop silhouette', 'Pearl-tipped faceted bead tassels'],
    careInstructions: ['Keep dry and store in a zip pouch away from moisture.'],
    variants: [
      { sku: 'AG-JWL-008-BLUSH', label: 'Blush Pink Drops + Antique Gold', priceDeltaPaise: 0 },
      { sku: 'AG-JWL-008-AMBER', label: 'Warm Amber Drops + Antique Gold', priceDeltaPaise: 0 },
    ],
    customizationSchema: [],
  },
];

async function main() {
  const categoryMap = new Map<string, string>();

  for (const cat of SEED_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        tagline: cat.tagline,
        description: cat.description,
        imageUrl: cat.imageUrl,
        badgeLabel: cat.badgeLabel,
        sortOrder: cat.sortOrder,
        isActive: true,
        deletedAt: null,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  for (const item of SEED_PRODUCTS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing seeded category for slug ${item.categorySlug}`);
    }

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        categoryId,
        title: item.title,
        sku: item.sku,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        careInstructions: item.careInstructions,
        highlights: item.highlights,
        basePricePaise: item.basePricePaise,
        availability: item.availability,
        customizable: item.customizable,
        customizationSchema: item.customizationSchema,
        craftWindow: item.craftWindow,
        status: ProductStatus.ACTIVE,
        isFeatured: item.isFeatured,
        isBestSeller: item.isBestSeller,
        isNewArrival: item.isNewArrival,
        releaseOrder: item.releaseOrder,
        deletedAt: null,
      },
      create: {
        categoryId,
        title: item.title,
        slug: item.slug,
        sku: item.sku,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        careInstructions: item.careInstructions,
        highlights: item.highlights,
        basePricePaise: item.basePricePaise,
        availability: item.availability,
        customizable: item.customizable,
        customizationSchema: item.customizationSchema,
        craftWindow: item.craftWindow,
        status: ProductStatus.ACTIVE,
        isFeatured: item.isFeatured,
        isBestSeller: item.isBestSeller,
        isNewArrival: item.isNewArrival,
        releaseOrder: item.releaseOrder,
      },
    });

    const existingPrimary = await prisma.productMedia.findFirst({
      where: { productId: product.id, isPrimary: true },
    });
    if (!existingPrimary) {
      await prisma.productMedia.create({
        data: {
          productId: product.id,
          type: MediaType.IMAGE,
          url: item.imageUrl,
          altText: item.title,
          sortOrder: 0,
          isPrimary: true,
        },
      });
    }

    for (let i = 0; i < item.variants.length; i++) {
      const v = item.variants[i];
      const variant = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          productId: product.id,
          label: v.label,
          priceDeltaPaise: v.priceDeltaPaise,
          sortOrder: i,
          isActive: true,
        },
        create: {
          productId: product.id,
          sku: v.sku,
          label: v.label,
          priceDeltaPaise: v.priceDeltaPaise,
          sortOrder: i,
        },
      });

      await prisma.inventory.upsert({
        where: { variantId: variant.id },
        update: {
          productId: product.id,
          trackStock: item.availability === ProductAvailability.READY_TO_SHIP,
        },
        create: {
          productId: product.id,
          variantId: variant.id,
          trackStock: item.availability === ProductAvailability.READY_TO_SHIP,
          quantityAvailable: item.availability === ProductAvailability.READY_TO_SHIP ? 10 : 0,
        },
      });
    }
  }

  console.log(`Seeded ${SEED_CATEGORIES.length} categories and ${SEED_PRODUCTS.length} products.`);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
