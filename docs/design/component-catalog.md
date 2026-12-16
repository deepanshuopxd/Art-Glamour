# Component Catalog — Art Glamour

> **Document Status:** Phase 02 — Design Primitives & Customer Storefront Components Implemented (`apps/web/src/components/`)  
> **Last Updated:** 2026-12-14

---

## 1. Design System Primitives (`src/components/ui/`) — Implemented

| Component | Variants / States | Notes |
| :--- | :--- | :--- |
| `BrandLogo` | `sm`, `md`, `lg`, `showWordmark` | Circular gold-trimmed frame for `art-glamour-logo-seal.png` |
| `Button` | `primary` (`#BF5012`), `secondary` (cream), `outline`, `ghost`, `danger`; `sm/md/lg`; `loading` | Accessible focus ring |
| `Input` / `Textarea` / `Select` | Label, hint, error, disabled | Integrated with React Hook Form + Zod |
| `Badge` | `cream`, `orange`, `gold`, `success`, `warning`, `danger` | Availability, custom keepsakes, status pills |
| `Card` | `elevated`, `cream`, `outlined`, `apricot` | Warm `#E8D8C3` border |
| `Modal` / `ConfirmDialog` | Keyboard `Esc` & backdrop dismiss | Used for image zoom & confirmation dialogs |
| `ToastProvider` | `success`, `info`, `warning`, `error` | Non-blocking toast queue (`useToast`) |
| `SkeletonBlock` / `ProductCardSkeleton` / `EmptyState` / `ErrorState` | Loading placeholders & recovery UI | Shared across pages & error boundaries |

---

## 2. Layout & Storefront Components (`src/components/layout/` & `storefront/` & `storytelling/`) — Implemented

- `SiteHeader` — Sticky navigation bar, active route indicator, expandable quick search -> `/shop?q=...`, wishlist badge, shopping bag button, responsive mobile drawer.
- `SiteFooter` — Collections links, Studio & Care links, policy links, newsletter preview form.
- `CartDrawer` — Slide-over bag with customization summaries, quantity steppers, item removal, and INR subtotal.
- `StorytellingLanding` — Pre-login editorial narrative, category showcase, tabbed Featured/Best Sellers/New Arrivals, custom order promotion, and growth-ready video/testimonial slots.
- `ProductCard` — Reusable creation card with INR starting price, wishlist toggle, and customization indicator.
- `ShopCatalogClient` — URL-synchronized category, keyword, price ceiling, availability, sorting, and pagination controls.
- `ProductDetailClient` — Lightbox image zoom, variant pricing selector, dynamic Zod customization form, quantity stepper, Add to Bag, care guide, and related items.

---

## 3. Upcoming Components (Phases 04–07)

- Authentication forms (`GoogleSignInButton`, `PhoneOtpModal`, `LinkAccountDialog`) — Blueprinted in `/design-system`
- Checkout stepper & Direct-to-Admin UPI UTR proof form — Blueprinted in `/design-system`
- Customer Dashboard & Order Timeline (`DeliveryEstimateCard`, `CancellationRequestModal`) — Blueprinted in `/design-system`
- Protected Admin Components (`AdminSidebar`, `KpiStatCard`, `MediaUploader`, `DeliveryEstimateModal`, `CancellationReviewModal`) — Blueprinted in `/design-system`
