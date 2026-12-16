# Changelog — Art Glamour

## [0.8.0] — 2026-12-16 (Phase 09 Complete: Security Hardening, Accessibility Fixes & Headless Chrome QA Suite)

### Security & Reliability
- [`apps/web/next.config.ts`](../../apps/web/next.config.ts): added security HTTP response headers across all routes (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `X-DNS-Prefetch-Control: off`).
- [`apps/api/src/modules/admin/admin.dto.ts`](../../apps/api/src/modules/admin/admin.dto.ts) & [`admin.service.ts`](../../apps/api/src/modules/admin/admin.service.ts): tightened `adminSignedUploadSchema` and `createSignedMediaUploadUrl` to block path traversal (`..`, `/`, `\`), enforce MIME-to-extension alignment, and emit UUID-prefixed canonical storage keys.
- [`apps/api/src/common/filters/http-exception.filter.ts`](../../apps/api/src/common/filters/http-exception.filter.ts): mapped Express `PayloadTooLargeError` (`413 PAYLOAD_TOO_LARGE`) and malformed JSON (`400 INVALID_JSON`) cleanly instead of returning HTTP `500`.

### Accessibility, Responsiveness & QA Automation
- [`apps/web/src/components/storytelling/StorytellingLanding.tsx`](../../apps/web/src/components/storytelling/StorytellingLanding.tsx): fixed a `9px` horizontal overflow (`1289 > 1280`) detected on `/` at `laptop-1280` by adding `overflow-x-clip` to the landing shell and slide-in chapters.
- [`apps/web/src/app/account/page.tsx`](../../apps/web/src/app/account/page.tsx), [`apps/web/src/app/admin/page.tsx`](../../apps/web/src/app/admin/page.tsx), and [`apps/web/src/components/ui/FormControls.tsx`](../../apps/web/src/components/ui/FormControls.tsx): added `<h1>` / `<main>` landmark hierarchy across loading/unauthenticated states and `useId()` label-control binding + `aria-invalid`/`aria-describedby` wiring.
- [`apps/api/test/auth.security.test.ts`](../../apps/api/test/auth.security.test.ts) & [`scripts/qa-phase9-verify.mjs`](../../scripts/qa-phase9-verify.mjs) (`npm run qa:e2e`): expanded security assertions (`12` API security/integration tests) and built an automated bundle secret scanner + headless Chrome 4-viewport (`1440px`, `1280px`, `768px`, `375px`) E2E/A11y/theme/drawer harness.
- Updated [`security-architecture.md`](../security/security-architecture.md), [`security-checklist.md`](../security/security-checklist.md), [`test-strategy.md`](../testing/test-strategy.md), [`test-results.md`](../testing/test-results.md), [`phase-status.md`](phase-status.md), and [`project-roadmap.md`](project-roadmap.md).

## [0.7.0] — 2026-12-16 (Phase 08 Complete: Dockerfiles, Compose Profiles, GitHub Actions CI & Infra Docs)

### Added
- Container build & ignore setup: [`.dockerignore`](../../.dockerignore), [`infrastructure/docker/api.Dockerfile`](../../infrastructure/docker/api.Dockerfile), and [`infrastructure/docker/web.Dockerfile`](../../infrastructure/docker/web.Dockerfile) (multi-stage `node:22-alpine` non-root `nestapi` / `nextjs` runtime images with health checks).
- Compose stacks: [`docker-compose.yml`](../../docker-compose.yml) (hosted Supabase default + optional `local-db` PostgreSQL 18 profile + persistent uploads volume) and [`docker-compose.dev.yml`](../../docker-compose.dev.yml) (hot-reload bind-mount dev override).
- CI pipeline: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (`verify` job + Buildx `docker-build` validation job).

### Changed
- [`apps/web/next.config.ts`](../../apps/web/next.config.ts): enabled conditional `output: 'standalone'` when `NEXT_OUTPUT=standalone` is set during Linux container builds while keeping local Windows builds fast.
- [`.env.example`](../../.env.example): aligned with Zod env schema (`CURRENCY_CODE=INR`).
- Reconciled [`docs/infrastructure/docker-setup.md`](../infrastructure/docker-setup.md), [`docs/infrastructure/kafka-decision.md`](../infrastructure/kafka-decision.md), [`docs/infrastructure/environment-configuration.md`](../infrastructure/environment-configuration.md), [`docs/architecture/deployment-architecture.md`](../architecture/deployment-architecture.md), and [`README.md`](../../README.md) with actual implementation and host Docker availability status.

## [0.6.0] — 2026-12-15 (Phase 05 Complete: Order Timeline, ETA History, Showcase CMS, Galleries & Full Admin Tabs)
### Added
- **Customer Order Tracking & Delivery Estimate Timeline ([`OrderTimeline.tsx`](../../apps/web/src/components/orders/OrderTimeline.tsx), [`account/page.tsx`](../../apps/web/src/app/account/page.tsx)):** Visual 6-stage progress tracker (`Order Placed` -> `Delivered` / `Cancelled`) plus full chronological status & `[ETA: ...]` schedule change timeline visible in Customer `My Orders`.
- **ETA Change Reason & Audit Logging ([`admin.service.ts`](../../apps/api/src/modules/admin/admin.service.ts), [`AdminOrdersPanel.tsx`](../../apps/web/src/components/admin/AdminOrdersPanel.tsx)):** Admin ETA updates record previous/next delivery dates and optional customer-visible `etaReason` into both `OrderStatusHistory` and `AuditLog` (`ADMIN_ORDER_ETA_UPDATED`), even when status stays unchanged.
- **Live Landing Showcase Videos & Customer Stories ([`AdminShowcasePanel.tsx`](../../apps/web/src/components/admin/AdminShowcasePanel.tsx), [`StorytellingLanding.tsx`](../../apps/web/src/components/storytelling/StorytellingLanding.tsx), [`mediaUpload.ts`](../../apps/web/src/lib/mediaUpload.ts)):** Owner can upload MP4/WebM pouring reels and customer satisfaction photo stories to `art-glamour-media` Storage and publish them live onto the homepage (`/testimonials` cached via `CatalogCacheService`).
- **Multi-Image Product Galleries ([`AdminProductsPanel.tsx`](../../apps/web/src/components/admin/AdminProductsPanel.tsx), [`ProductDetailClient.tsx`](../../apps/web/src/components/storefront/ProductDetailClient.tsx), [`next.config.ts`](../../apps/web/next.config.ts)):** Products support up to 6 gallery angles uploaded to Supabase Storage with interactive thumbnail switching and `*.supabase.co` Next/Image allowlisting.
- **Complete Admin Portal Tabs ([`admin/page.tsx`](../../apps/web/src/app/admin/page.tsx), [`AdminCustomersPanel.tsx`](../../apps/web/src/components/admin/AdminCustomersPanel.tsx), [`AdminInquiriesPanel.tsx`](../../apps/web/src/components/admin/AdminInquiriesPanel.tsx), [`AdminAuditPanel.tsx`](../../apps/web/src/components/admin/AdminAuditPanel.tsx)):** Added `Customers`, `Showcase & Videos`, `Custom Enquiries`, and `Audit History` management tabs backed by `AdminGuard`-protected APIs.
- **Documentation Sync:** Updated [`phase-status.md`](../../docs/progress/phase-status.md), [`project-roadmap.md`](../../docs/progress/project-roadmap.md), [`api-reference.md`](../../docs/api/api-reference.md), and [`test-results.md`](../../docs/testing/test-results.md).

## [0.5.4] — 2026-12-15 (Turbopack Dev Speedup, Package Import Optimization & Auto-Invalidated Catalog Cache)
### Changed
- **Frontend Dev & SSR Optimization ([`apps/web/package.json`](../../apps/web/package.json), [`next.config.ts`](../../apps/web/next.config.ts), [`catalogApi.ts`](../../apps/web/src/lib/catalogApi.ts)):**
  - Switched `apps/web` `dev` script to `next dev --turbopack --port 3000` and enabled `experimental.optimizePackageImports` for `lucide-react` and `framer-motion`.
  - Wrapped server catalog fetches in React `cache(...)`, targeted `127.0.0.1` instead of `localhost` on SSR to skip IPv6 resolution delays on Windows, and added 4s `AbortSignal.timeout(4000)` fallback safety.
- **API Public Catalog Cache with Instant Admin Invalidation ([`catalog-cache.service.ts`](../../apps/api/src/prisma/catalog-cache.service.ts), [`products.service.ts`](../../apps/api/src/modules/products/products.service.ts), [`categories.service.ts`](../../apps/api/src/modules/categories/categories.service.ts), [`admin.service.ts`](../../apps/api/src/modules/admin/admin.service.ts)):**
  - Added a 60s in-memory `CatalogCacheService` (bypassed in `NODE_ENV=test`) for `/categories` and `/products` and invalidated automatically on Admin product creation, edits, and archival.

## [0.5.3] — 2026-12-15 (Registered Customer Order Validation, Collision-Free Order IDs & Customer My Orders Sections)
### Changed
- **Registered-Gmail Enforcement ([`admin.service.ts`](../../apps/api/src/modules/admin/admin.service.ts), [`AdminOrdersPanel.tsx`](../../apps/web/src/components/admin/AdminOrdersPanel.tsx), [`admin/page.tsx`](../../apps/web/src/app/admin/page.tsx)):**
  - `POST /api/v1/admin/orders` now requires the entered `customerEmail` to match an active registered `User` row (`deletedAt: null, isActive: true`), rejecting unknown Gmail addresses with `400 CUSTOMER_ACCOUNT_NOT_FOUND`.
  - `GET /api/v1/admin/orders` returns `registeredAccounts` (`id, email, name`) alongside orders so the Admin form auto-suggests registered accounts via `<datalist>` and displays inline account verification feedback before submit.
- **Unique Order ID Generation ([`AdminOrdersPanel.tsx`](../../apps/web/src/components/admin/AdminOrdersPanel.tsx)):**
  - Upgraded Order ID auto-generation (`AG-WA-YYYYMMDD-XXXXXX`) to 6 random digits checked against existing studio order numbers, alongside existing PostgreSQL `@unique` (`Order.orderNumber`) and backend `409 DUPLICATE_ORDER_ID` enforcement.
- **Customer My Orders Sections ([`account/page.tsx`](../../apps/web/src/app/account/page.tsx)):**
  - Split customer `My Orders` into filterable **Active Orders**, **Completed Orders** (`DELIVERED` only), and **Cancelled Orders** (`CANCELLED`) sections.

## [0.5.2] — 2026-12-15 (Admin Orders Workflow Sections, Delivered Rewind Warning, Manual Entry & Login-Gated WhatsApp Queries)
### Changed
- **Admin Dashboard Orders UX ([`AdminOrdersPanel.tsx`](../../apps/web/src/components/admin/AdminOrdersPanel.tsx), [`admin/page.tsx`](../../apps/web/src/app/admin/page.tsx), [`admin/login/page.tsx`](../../apps/web/src/app/admin/login/page.tsx)):**
  - Renamed UI copy from "Manual Orders" to **Orders** (`Create New Order`, `Create Order`, `Orders` stat card & tab).
  - Added an explicit **Catalog Product / Manual Entry** mode toggle plus a `Manual Entry` option inside the `Catalog Product` dropdown.
  - Split orders into **Active Orders** (`ORDER_PLACED`..`SHIPPED`), **Completed Orders** (strictly `DELIVERED` only), and **Cancelled Orders** (`CANCELLED`), with filter pills. Added the same pending vs approved/rejected separation in [`AdminCancellationsPanel.tsx`](../../apps/web/src/components/admin/AdminCancellationsPanel.tsx).
  - Added both an inline warning banner and a blocking confirmation dialog (`ConfirmDialog` in [`Modal.tsx`](../../apps/web/src/components/ui/Modal.tsx)) whenever the owner attempts to change an already `DELIVERED` order to another status (e.g., `READY_FOR_DISPATCH`).
- **Landing & Storefront WhatsApp Rules ([`StorytellingLanding.tsx`](../../apps/web/src/components/storytelling/StorytellingLanding.tsx), [`SiteHeader.tsx`](../../apps/web/src/components/layout/SiteHeader.tsx), [`SiteFooter.tsx`](../../apps/web/src/components/layout/SiteFooter.tsx), [`ProductCard.tsx`](../../apps/web/src/components/storefront/ProductCard.tsx), [`ProductDetailClient.tsx`](../../apps/web/src/components/storefront/ProductDetailClient.tsx), [`custom-orders/page.tsx`](../../apps/web/src/app/custom-orders/page.tsx), [`about/page.tsx`](../../apps/web/src/app/about/page.tsx), [`policies/page.tsx`](../../apps/web/src/app/policies/page.tsx), [`login/page.tsx`](../../apps/web/src/app/login/page.tsx)):**
  - Landing page (`/`) now displays only the studio WhatsApp number (`+91 7060821370`) with zero `wa.me` WhatsApp query buttons/links.
  - Added `GET /api/v1/auth/session` (`OptionalSessionGuard`) and `StorefrontContext` session tracking (`StudioWhatsAppAction`) so interactive `wa.me` product/custom WhatsApp query buttons unlock only after customer Google sign-in.

## [0.5.1] — 2026-12-15 (PgBouncer Transaction Pooler Compatibility Fix)
### Fixed
- Replaced all interactive Prisma `this.prisma.$transaction(async (tx) => ...)` blocks in [`auth.service.ts`](../../apps/api/src/modules/auth/auth.service.ts), [`orders.service.ts`](../../apps/api/src/modules/orders/orders.service.ts), and [`admin.service.ts`](../../apps/api/src/modules/admin/admin.service.ts) with direct Prisma operations and single-roundtrip atomic batch `this.prisma.$transaction([...])` arrays, preventing `Transaction not found` timeouts over cross-region Supabase PgBouncer Transaction Pooler (`:6543`).

## [0.5.0] — 2026-12-15 (WhatsApp-First Showcase, Google-Only Auth, Private Two-Gmail Admin & Manual Orders)
### Changed
- **Business Model Pivot (`/` Showcase, `/shop` Live Pricing, Direct WhatsApp):**
  - Completely removed Phone OTP endpoints/guards/UI (`/verify-phone`, `/api/v1/auth/otp/*`, `OtpDispatcherService`, `PhoneVerifiedGuard`) and direct website purchasing/cart/UPI checkout (`CartDrawer`, direct cart/checkout/payment tables).
  - Updated storefront catalog (`/shop`, `/products/[slug]`) to read live owner-managed products & INR prices from `apps/api` and route enquiries/purchases directly to **WhatsApp (`7060821370` · `https://wa.me/917060821370`)** with pre-filled product details. Keeping homepage (`/`) price-free and bag-free.
  - Added the studio address (**Surya Complex, Kaladhungi Road, Durga Colony, Azad Nagar, Heera Naagar, Haldwani, Uttarakhand 263139.**) across footer, about, policies, product detail, and custom-order pages.
- **Database Migration (`0003_whatsapp_showcase_pivot`):** Applied cleanly to hosted Supabase `art_glamour` PostgreSQL (`16` public tables active with RLS enabled).

### Added
- **Google-Only Customer Portal (`/login`, `/account` -> My Orders):** Customers sign in via Google OIDC, view orders created manually for their Gmail address, and submit request-only cancellations (`POST /api/v1/orders/:id/cancellation-request`).
- **Private Two-Gmail Admin Portal (`/admin/login`, `/admin`):** Invisible from customer pages (`CUSTOMER_PAGES_HIDE_ADMIN_LINK: true`), guarded by separate `ag_admin_session` cookie + strict 2-Gmail `ADMIN_ALLOWED_EMAILS` allowlist (`AdminGuard`), enabling product CRUD, demand-based INR price updates, Supabase `art-glamour-media` uploads, manual WhatsApp order creation (Unique Order ID + Customer Gmail), order status/ETA edits, and cancellation Approve/Reject decisions.

## [0.4.1] — 2026-12-15 (Hosted Supabase Connection, RLS Lockdown, Seed & Storage Bucket)
### Added
- Installed `supabase` CLI (`v3.6.0`) and `@supabase/supabase-js` in `@art-glamour/web` and `@art-glamour/api`; initialized `supabase/config.jsonc` (`project_id: "art_glamour"`, `art-glamour-media` bucket spec).
- Added [`apps/web/src/lib/supabase/client.ts`](../../apps/web/src/lib/supabase/client.ts), [`SupabaseStorageService`](../../apps/api/src/modules/storage/supabase-storage.service.ts), `GET /api/v1/health/supabase`, [`scripts/with-root-env.mjs`](../../scripts/with-root-env.mjs), [`scripts/verify-supabase.mjs`](../../scripts/verify-supabase.mjs), and [`scripts/setup-supabase-storage.mjs`](../../scripts/setup-supabase-storage.mjs).
- Created git-ignored `.env` and `apps/web/.env.local` templates; updated `.gitignore` and `.env.example`.
- Added migration [`0002_supabase_rls_lockdown/migration.sql`](../../apps/api/prisma/migrations/0002_supabase_rls_lockdown/migration.sql) enabling Row Level Security on all 25 Art Glamour tables plus `_prisma_migrations`.
- Deployed migrations to hosted `art_glamour` Supabase PostgreSQL, seeded `6` collections and `8` resin products, created the `art-glamour-media` Storage bucket, and verified live NestJS queries + PostgREST RLS denial.

## [0.4.0] — 2026-12-14 (Velvet Onyx Dark Mode, Animated Storytelling Landing & Phase 04 Authentication/Authorization)
### Changed
- **Storytelling Landing Page (`/`):** Rebuilt `StorytellingLanding.tsx` and `SiteHeader.tsx` so `/` acts as an editorial gallery showcase featuring a top scroll-progress bar, hero parallax, 4 scroll-unlocked alternating left/right chapters, opposing left-to-right and right-to-left continuous product marquee tracks with Pause/Resume & exhibition modal preview, interactive Resin Alchemy finish explorer, 4 craft disciplines, studio video/customer-story slots, **zero product prices**, and **zero Add to Bag / shopping bag header clutter** on `/`. Updated `SiteFooter.tsx` badge to `Direct Studio UPI (INR)` so zero `₹` currency glyphs appear on `/`.
- **Velvet Onyx Dark Mode Palette (`apps/web/src/styles/tokens.css`):** Replaced `html.dark` muddy brown surfaces with Deep Velvet Onyx (`#0b0a0d`), Elevated Obsidian (`#131116` / `#17141b`), Radiant Amber Text (`#ff9852`), Champagne Gold (`#e7c16b`), and Warm Silk Cream (`#faf6ef`).

### Added
- **Phase 04 Backend Security & Auth (`apps/api`):**
  - Added `google-auth-library` OIDC token verification (`GoogleTokenVerifierService`) enforcing issuer, audience, expiry, and `email_verified === true` while keeping `phoneVerified = false`.
  - Built `AuthModule`, `AuthController`, `AuthService`, `auth.crypto.ts`, `auth.dto.ts`, and `OtpDispatcherService` supporting `/api/v1/auth/google`, `/otp/request`, `/otp/verify`, `/confirm-link`, `/logout`, and `/me`.
  - Implemented explicit proof-of-ownership account linking (`409 ACCOUNT_LINK_CONFIRMATION_REQUIRED` with HMAC-signed `linkProofToken` + `/confirm-link`; blocks Google-to-Google identity hijacking via `409 IDENTITY_CONFLICT`).
  - Added `SessionGuard`, `OptionalSessionGuard`, `RolesGuard`, `PhoneVerifiedGuard`, and global `CsrfOriginGuard` plus protected `GET /api/v1/admin/overview` (`AdminModule`).
  - Added 5 Supertest security tests in `apps/api/test/auth.security.test.ts`.
- **Phase 04 Frontend Auth Pages (`apps/web`):**
  - Added `apps/web/src/lib/apiClient.ts`, `/login`, `/verify-phone`, and `/account`, plus `NEXT_PUBLIC_API_URL` in `.env.example`.

## [0.3.0] — 2026-12-14 (Interactive Storytelling + Light/Dark Theme & Phase 03 — Backend and Database)
### Added
- **Frontend Interactive & Theme Upgrades (`apps/web`):**
  - Added Light (`#FFFDF9`/`#FAF3E8`) & Dark Obsidian (`#14100D`/`#1E1813`) resin theme system (`ThemeProvider`, `ThemeToggle`, `html.dark` tokens with WCAG-verified orange text contrast) persisted in `localStorage`.
  - Upgraded pre-login landing page (`StorytellingLanding.tsx`) with an interactive 4-chapter craft journey stage, interactive Resin Color & Finish Explorer, and interactive Custom Occasion Launcher feeding `/custom-orders?occasion=...`.
- **Backend & Supabase Prisma Foundation (`apps/api`):**
  - Scaffolded NestJS modular monolith (`apps/api`) with Helmet, narrow CORS, cookie-parser, `ThrottlerGuard`, `RequestIdMiddleware`, `ZodValidationPipe`, and sanitized `HttpExceptionFilter`.
  - Created normalized PostgreSQL Prisma schema (`apps/api/prisma/schema.prisma`), generated initial SQL migration (`0001_init/migration.sql`), and wrote idempotent catalog seed script (`prisma/seed.ts`).
  - Implemented `HealthModule`, `CategoriesModule`, `ProductsModule`, `TestimonialsModule`, and `InquiriesModule` under `/api/v1/*` with 5 Supertest integration tests (`apps/api/test/api.test.ts`).

## [0.2.0] — 2026-12-14 (Phase 02 — Frontend Foundation)
### Added
- Created structured catalog data model (`apps/web/src/data/catalog.ts`) covering all 8 handmade resin works across 6 collections (`varmala-preservation`, `nameplates`, `jewellery`, `platters-thalis`, plus upcoming `keychains-gifts` and `home-decor`), complete with variants, INR pricing, care instructions, and dynamic customization fields.
- Added pure catalog search, filtering, sorting, and pagination utility (`catalogQuery.ts`) with 4 unit tests (`catalogQuery.test.ts`).
- Built `StorefrontProvider` (`storefrontContext.tsx`) and slide-over `CartDrawer.tsx` with localStorage persistence for bag items and wishlist saves.
- Upgraded `SiteHeader` and `SiteFooter` with active navigation, quick search bar, wishlist badge, bag drawer trigger, mobile drawer, and studio journal form.
- Implemented full customer-facing pages: `/`, `/shop`, `/products/[slug]`, `/custom-orders`, `/about`, `/policies`, and `/wishlist`.

## [0.1.0] — 2026-12-14 (Phase 01 — Autonomous UI/UX & Design System)
### Added
- Recorded owner decisions (`INR ₹` + Direct-to-Admin UPI, Supabase PostgreSQL, workspace path, asset curation).
- Organized 9 unique studio images under `apps/web/public/images/` and created circular seal `art-glamour-logo-seal.png`.
- Built `@art-glamour/shared` and Orange-White-Cream UI primitives + `/design-system` blueprint gallery.

## [0.0.1] — 2026-12-14 (Phase 00 — Discovery & Planning)
### Added
- Audited environment and `Assests/`, created initial `docs/` structure, `.env.example`, and `README.md`.
