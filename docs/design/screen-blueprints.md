# Screen Design Blueprints — Art Glamour

> **Document Status:** Phase 01 — Implemented Directly in `apps/web` (`/` & `/design-system`)  
> **Last Updated:** 2026-12-14

---

## 1. Implemented Design Surfaces (`apps/web`)

1. **Storytelling Pre-Login Homepage (`/`, [StorytellingLanding.tsx](file:///C:/Users/deepanshu/OneDrive/Desktop/New%20folder/apps/web/src/components/storytelling/StorytellingLanding.tsx)):**
   - Warm white/cream editorial hero highlighting Art Glamour's circular gold seal logo and real resin keepsake photos.
   - Three-chapter craft narrative (*Keepsake Arrives -> Moisture-Cured & Hand-Arranged -> Multi-Layer Pour*).
   - Collection showcase and interactive category-filtered studio gallery with `INR ₹` formatting and quick-preview modal.
   - Dedicated growth-ready empty slots for upcoming studio pouring videos and verified customer satisfaction stories (zero fabricated testimonials).

2. **Living Design System & 6 Interactive Screen Blueprints (`/design-system`, [ScreenBlueprintsShowcase.tsx](file:///C:/Users/deepanshu/OneDrive/Desktop/New%20folder/apps/web/src/components/design-system/ScreenBlueprintsShowcase.tsx)):**
   - **Color & Typography Tokens:** Live swatches (`#FFFDF9`, `#FAF3E8`, `#F2E3CD`, `#BF5012`, `#E0742B`, `#C89B3C`, `#241C16`) + `Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`.
   - **Reusable UI Primitives:** `Button`, `Card`, `Badge`, `Input`, `Textarea`, `Select`, `Modal`, `ConfirmDialog`, `ToastProvider`, `SkeletonBlock`, `ProductCardSkeleton`, `EmptyState`, `ErrorState`, `BrandLogo`.
   - **Interactive Screen Previews:**
     - Catalogue & Product Customization (`INR ₹` pricing, couple name/date/motif inputs).
     - Separated Google OIDC + Mobile OTP Authentication & Explicit Account Linking warning.
     - Customer Dashboard + Direct-to-Admin Mobile/UPI transfer box with live UTR format validation (`isValidUtrReference`).
     - Order Tracking Timeline + Studio-Controlled Delivery Estimate card + Request-Only Cancellation flow (`PENDING` / `APPROVED` / `REJECTED`).
     - Admin Studio Portal KPIs + UPI UTR verification + Delivery Estimate revision + Cancellation approval/rejection queue.
