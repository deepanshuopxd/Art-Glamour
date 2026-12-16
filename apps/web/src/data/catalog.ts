export type ProductAvailability = 'READY_TO_SHIP' | 'MADE_TO_ORDER';

export interface ProductVariantOption {
  id: string;
  label: string;
  priceDeltaPaise: number;
  note?: string;
}

export interface ProductCustomizationField {
  key: string;
  label: string;
  placeholder: string;
  required: boolean;
  maxLength: number;
  multiline?: boolean;
}

export interface CatalogCategory {
  slug: string;
  name: string;
  tagline: string;
  image?: string;
  badgeLabel: string;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  image: string;
  gallery: string[];
  basePricePaise: number;
  availability: ProductAvailability;
  customizable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  releaseOrder: number;
  craftWindow: string;
  shortDescription: string;
  fullDescription: string;
  careInstructions: string[];
  highlights: string[];
  variants: ProductVariantOption[];
  customizationFields: ProductCustomizationField[];
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    slug: 'varmala-preservation',
    name: 'Varmala & Floral Frames',
    tagline: 'Preserve wedding garlands & milestone bouquets in heirloom shadowboxes.',
    image: '/images/products/resin-varmala-bridal-frame.jpg',
    badgeLabel: 'Bespoke Keepsakes',
  },
  {
    slug: 'nameplates',
    name: 'Resin Nameplates',
    tagline: 'Sacred entrance plaques & floral desk nameplates cast in cream & gold leaf.',
    image: '/images/products/resin-shiva-home-nameplate.jpg',
    badgeLabel: 'Custom Lettering',
  },
  {
    slug: 'jewellery',
    name: 'Jewellery & Bangles',
    tagline: 'Translucent amber bangles and botanical bezel earrings for festive wear.',
    image: '/images/products/resin-amber-gold-bangles.jpg',
    badgeLabel: 'Wearable Resin Art',
  },
  {
    slug: 'platters-thalis',
    name: 'Ring Platters & Pooja Thalis',
    tagline: 'Scalloped pearl-edged platters with Ganesha motifs & amber crystal accents.',
    image: '/images/products/resin-pooja-tilak-thali.jpg',
    badgeLabel: 'Ceremony Centerpieces',
  },
  {
    slug: 'keychains-gifts',
    name: 'Keychains & Custom Gifts',
    tagline: 'Personalized alphabet keychains & small keepsake tokens (upcoming studio additions).',
    badgeLabel: 'Adding Soon',
  },
  {
    slug: 'home-decor',
    name: 'Resin Home Decor',
    tagline: 'Coasters, serving trays & wall pieces cast in warm cream & amber resin.',
    badgeLabel: 'Adding Soon',
  },
];

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'ag-varmala-01',
    slug: 'royal-varmala-bridal-preservation-frame',
    title: 'Royal Varmala & Bridal Keepsake Frame',
    categorySlug: 'varmala-preservation',
    categoryName: 'Varmala & Floral Preservation',
    image: '/images/products/resin-varmala-bridal-frame.jpg',
    gallery: ['/images/products/resin-varmala-bridal-frame.jpg'],
    basePricePaise: 849900,
    availability: 'MADE_TO_ORDER',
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
    careInstructions: [
      'Display indoors away from prolonged direct afternoon sunlight.',
      'Wipe frame and resin face gently with a dry microfiber cloth.',
      'Do not use ammonia-based glass sprays directly on resin.',
    ],
    highlights: [
      'Moisture-dried garland preservation',
      'Includes couple portrait bays & bangle mounts',
      'Anti-yellowing UV-stabilized resin finish',
    ],
    variants: [
      { id: 'varmala-18x24', label: 'Standard 18 × 24 inch Frame', priceDeltaPaise: 0 },
      { id: 'varmala-24x30', label: 'Grand 24 × 30 inch Frame', priceDeltaPaise: 250000 },
    ],
    customizationFields: [
      {
        key: 'coupleNames',
        label: 'Couple Names (Gold Lettering)',
        placeholder: 'e.g., Kanchan & Asha',
        required: true,
        maxLength: 60,
      },
      {
        key: 'weddingDate',
        label: 'Wedding / Ceremony Date',
        placeholder: 'e.g., 12.05.2026',
        required: true,
        maxLength: 32,
      },
      {
        key: 'keepsakeNotes',
        label: 'Garland & Memorabilia Instructions',
        placeholder: 'Mention bangles, kaleere, or portrait orientation preferences...',
        required: false,
        maxLength: 300,
        multiline: true,
      },
    ],
  },
  {
    id: 'ag-thali-02',
    slug: 'amber-crystal-ganesha-pooja-thali',
    title: 'Amber Crystal Ganesha Pooja & Tilak Thali',
    categorySlug: 'platters-thalis',
    categoryName: 'Ring Platters & Pooja Thalis',
    image: '/images/products/resin-pooja-tilak-thali.jpg',
    gallery: ['/images/products/resin-pooja-tilak-thali.jpg'],
    basePricePaise: 219900,
    availability: 'MADE_TO_ORDER',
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
    careInstructions: [
      'Clean gently with a damp soft cloth after rituals; do not soak in water.',
      'Avoid placing burning camphor or hot diyas directly on bare resin without a metal base.',
    ],
    highlights: [
      'Two integrated roli-chawal katoris',
      'Hand-placed amber crystal halo',
      'Gold-trimmed scalloped edges',
    ],
    variants: [
      { id: 'thali-10', label: '10-inch Scalloped Thali', priceDeltaPaise: 0 },
      { id: 'thali-12', label: '12-inch Festive Thali + Diya Slot', priceDeltaPaise: 45000 },
    ],
    customizationFields: [
      {
        key: 'crystalAccent',
        label: 'Center Motif & Crystal Tone',
        placeholder: 'e.g., Amber Orange Crystals + Gold Ganesha',
        required: false,
        maxLength: 80,
      },
      {
        key: 'customLine',
        label: 'Optional Blessing or Family Name',
        placeholder: 'Leave blank for motif-only finish',
        required: false,
        maxLength: 60,
      },
    ],
  },
  {
    id: 'ag-platter-03',
    slug: 'pearl-halo-engagement-ring-platter',
    title: 'Pearl-Halo Engagement Ring Platter',
    categorySlug: 'platters-thalis',
    categoryName: 'Ring Platters & Pooja Thalis',
    image: '/images/products/resin-engagement-ring-platter.jpg',
    gallery: ['/images/products/resin-engagement-ring-platter.jpg'],
    basePricePaise: 269900,
    availability: 'MADE_TO_ORDER',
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
    careInstructions: [
      'Store wrapped in the supplied soft butter-paper pouch after the ceremony.',
      'Wipe fingerprints lightly using a dry microfiber cloth.',
    ],
    highlights: [
      'Twin hexagonal resin ring holders',
      'Custom couple names, shloka & date',
      'Pearl-studded geode perimeter',
    ],
    variants: [
      { id: 'platter-12', label: '12-inch Ring Platter (2 Ring Holders)', priceDeltaPaise: 0 },
      { id: 'platter-14', label: '14-inch Platter + Name Easel Stand', priceDeltaPaise: 50000 },
    ],
    customizationFields: [
      {
        key: 'coupleNames',
        label: 'Couple Names',
        placeholder: 'e.g., Aishwarya & Lavlesh',
        required: true,
        maxLength: 60,
      },
      {
        key: 'ceremonyDate',
        label: 'Engagement Date',
        placeholder: 'e.g., 24th November 2026',
        required: true,
        maxLength: 40,
      },
      {
        key: 'shlokaPreference',
        label: 'Blessing / Quote Preference',
        placeholder: 'e.g., Vakratunda Mahakaya Ganesha Shloka',
        required: false,
        maxLength: 140,
      },
    ],
  },
  {
    id: 'ag-nameplate-04',
    slug: 'shivalaya-gold-home-nameplate',
    title: 'Shivalaya Ivory & Gold Home Nameplate',
    categorySlug: 'nameplates',
    categoryName: 'Resin Nameplates',
    image: '/images/products/resin-shiva-home-nameplate.jpg',
    gallery: ['/images/products/resin-shiva-home-nameplate.jpg'],
    basePricePaise: 349900,
    availability: 'MADE_TO_ORDER',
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
    careInstructions: [
      'Suitable for covered residential entrances and foyers.',
      'Dust softly; avoid abrasive scrubbers over mirror-gold acrylic letters.',
    ],
    highlights: [
      '3D gold-mirror acrylic lettering & Trishul motif',
      'Pressed floral corner medallions & pearls',
      'Includes concealed wall-mount hardware',
    ],
    variants: [
      { id: 'np-14x14', label: '14 × 14 inch Square Plaque', priceDeltaPaise: 0 },
      { id: 'np-16x16', label: '16 × 16 inch Grand Entrance Plaque', priceDeltaPaise: 70000 },
    ],
    customizationFields: [
      {
        key: 'familyName',
        label: 'Family Name / House Name',
        placeholder: 'e.g., KHADKA NIWAS',
        required: true,
        maxLength: 50,
      },
      {
        key: 'headerMantra',
        label: 'Top Title & Mantra (Hindi or English)',
        placeholder: 'e.g., शिवालय / ॥ श्री शिवाय नमस्तुभ्यं ॥',
        required: false,
        maxLength: 90,
      },
    ],
  },
  {
    id: 'ag-desk-05',
    slug: 'botanical-cream-desk-nameplate',
    title: 'Pressed Daisy & Gold-Flake Desk Nameplate',
    categorySlug: 'nameplates',
    categoryName: 'Resin Nameplates',
    image: '/images/products/resin-desk-nameplate-floral.jpg',
    gallery: ['/images/products/resin-desk-nameplate-floral.jpg'],
    basePricePaise: 189900,
    availability: 'MADE_TO_ORDER',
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
    careInstructions: [
      'Keep on level indoor desk surfaces away from sharp stationery impacts.',
      'Wipe gently with a soft cotton cloth.',
    ],
    highlights: [
      'Freestanding gold-flake resin pedestal',
      'Real pressed purple & golden daisies',
      'Custom name and title/designation',
    ],
    variants: [
      { id: 'desk-std', label: 'Standard Desk Size (9 × 5 inch)', priceDeltaPaise: 0 },
      { id: 'desk-exec', label: 'Executive Desk Size (11 × 6 inch)', priceDeltaPaise: 40000 },
    ],
    customizationFields: [
      {
        key: 'personName',
        label: 'Full Name',
        placeholder: 'e.g., Mrs Anjana Pandey',
        required: true,
        maxLength: 45,
      },
      {
        key: 'designation',
        label: 'Designation / Subtitle',
        placeholder: 'e.g., Director',
        required: false,
        maxLength: 45,
      },
    ],
  },
  {
    id: 'ag-rose-06',
    slug: 'crimson-rose-bouquet-memory-frame',
    title: 'Crimson Rose Bouquet Memory Frame',
    categorySlug: 'varmala-preservation',
    categoryName: 'Varmala & Floral Preservation',
    image: '/images/products/resin-rose-bouquet-frame.jpg',
    gallery: ['/images/products/resin-rose-bouquet-frame.jpg'],
    basePricePaise: 399900,
    availability: 'MADE_TO_ORDER',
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
    careInstructions: [
      'Ship flowers fresh or air-dried following studio packing instructions after order confirmation.',
      'Avoid direct heat or damp bathroom walls.',
    ],
    highlights: [
      'Preserves milestone bouquets',
      'Custom date & celebration heading',
      'Satin ribbon, pearl & gold-leaf framing',
    ],
    variants: [
      { id: 'rose-10x10', label: '10 × 10 inch Wooden Frame', priceDeltaPaise: 0 },
      { id: 'rose-12x12', label: '12 × 12 inch Deep Shadowbox', priceDeltaPaise: 80000 },
    ],
    customizationFields: [
      {
        key: 'occasionHeading',
        label: 'Occasion Heading',
        placeholder: 'e.g., Happy Birthday / Forever Yours',
        required: true,
        maxLength: 45,
      },
      {
        key: 'occasionDate',
        label: 'Date',
        placeholder: 'e.g., 30-10-24',
        required: true,
        maxLength: 24,
      },
      {
        key: 'ribbonColor',
        label: 'Ribbon & Background Tint',
        placeholder: 'e.g., Blush Pink Ribbon on Soft Cream Tint',
        required: false,
        maxLength: 80,
      },
    ],
  },
  {
    id: 'ag-bangles-07',
    slug: 'amber-honey-gold-foil-bangles',
    title: 'Amber Honey & Gold-Foil Resin Bangles (Set of 4)',
    categorySlug: 'jewellery',
    categoryName: 'Jewellery & Bangles',
    image: '/images/products/resin-amber-gold-bangles.jpg',
    gallery: ['/images/products/resin-amber-gold-bangles.jpg'],
    basePricePaise: 129900,
    availability: 'READY_TO_SHIP',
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
    careInstructions: [
      'Remove before washing hands with harsh detergents or applying perfume directly.',
      'Store flat inside the padded gift box.',
    ],
    highlights: [
      'Lightweight skin-smooth inner rim',
      'Available in Indian bangle sizes 2.2 to 2.8',
      'Suspended champagne-gold leaf',
    ],
    variants: [
      { id: 'bangle-22', label: 'Size 2.2 (Small)', priceDeltaPaise: 0 },
      { id: 'bangle-24', label: 'Size 2.4 (Medium)', priceDeltaPaise: 0 },
      { id: 'bangle-26', label: 'Size 2.6 (Large)', priceDeltaPaise: 0 },
      { id: 'bangle-28', label: 'Size 2.8 (XL)', priceDeltaPaise: 10000 },
    ],
    customizationFields: [
      {
        key: 'floralOption',
        label: 'Optional Custom Foil / Petal Note',
        placeholder: 'e.g., Pure amber + gold leaf, or add tiny white petals',
        required: false,
        maxLength: 100,
      },
    ],
  },
  {
    id: 'ag-earrings-08',
    slug: 'blush-floral-filigree-resin-earrings',
    title: 'Blush Floral & Gold-Foil Filigree Earrings',
    categorySlug: 'jewellery',
    categoryName: 'Jewellery & Bangles',
    image: '/images/products/resin-floral-earrings.jpg',
    gallery: ['/images/products/resin-floral-earrings.jpg'],
    basePricePaise: 89900,
    availability: 'READY_TO_SHIP',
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
    careInstructions: [
      'Keep dry and store in a zip pouch away from moisture to preserve antique gold polish.',
      'Avoid spraying hairspray or perfume directly onto beads.',
    ],
    highlights: [
      'Real preserved micro-botanicals',
      'Lightweight festive drop silhouette',
      'Pearl-tipped faceted bead tassels',
    ],
    variants: [
      { id: 'ear-blush', label: 'Blush Pink Drops + Antique Gold', priceDeltaPaise: 0 },
      { id: 'ear-amber', label: 'Warm Amber Drops + Antique Gold', priceDeltaPaise: 0 },
    ],
    customizationFields: [],
  },
];

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  return CATALOG_PRODUCTS.find((product) => product.slug === slug);
}

export function getRelatedProducts(product: CatalogProduct, limit = 4): CatalogProduct[] {
  const sameCategory = CATALOG_PRODUCTS.filter(
    (item) => item.categorySlug === product.categorySlug && item.id !== product.id,
  );
  const others = CATALOG_PRODUCTS.filter(
    (item) => item.categorySlug !== product.categorySlug && item.id !== product.id,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
