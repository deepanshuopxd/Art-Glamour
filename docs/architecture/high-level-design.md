# High-Level Design (HLD) — Art Glamour

> **Document Status:** Phase 02 — `apps/web` Storefront Foundation Implemented (`apps/api` Pending Phase 03)  
> **Last Updated:** 2026-12-14

---

## 1. Frontend Architecture (`apps/web`)

- **Framework:** Next.js App Router (React + TypeScript).
- **Styling & UI:** Tailwind CSS v4 (or v3.4 LTS) with custom CSS design tokens for the **Orange + White + Cream** resin visual language, Lucide React icons, and Framer Motion for subtle luxury transitions (respecting `prefers-reduced-motion`).
- **Forms & Validation:** React Hook Form + Zod sharing validation rules from `packages/shared`.
- **Server & Client State:**
  - Server Components for SEO-friendly public storytelling homepage, product catalog, and product detail pages.
  - TanStack Query for authenticated cart synchronization, customer dashboard polling/refetching, and admin management tables.
- **Route Groups:**
  - `(public)/` — Storytelling landing page, `/shop`, `/products/[slug]`, `/custom-orders`, `/about`, `/policies/*`
  - `(auth)/` — `/login`, `/verify-phone`, `/link-account`
  - `(customer)/` — `/account`, `/orders`, `/orders/[id]`, `/wishlist`, `/cart`, `/checkout`
  - `admin/` — `/admin` (Overview), `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/cancellations`, `/admin/customers`, `/admin/testimonials`, `/admin/audit-logs`

---

## 2. Backend Architecture (`apps/api`)

- **Framework:** NestJS + TypeScript + Prisma ORM.
- **Cross-Cutting Layers:**
  - Global validation pipe (DTO validation via `class-validator` or Zod schema pipes, stripping unknown fields).
  - Global exception filter producing sanitized, consistent `{ code, message, details?, requestId }` responses without leaking stack traces or DB internals.
  - Security middleware: Helmet headers, strict CORS allowlist (`WEB_ORIGIN`), CSRF origin/token protection for cookie-authenticated mutations, tiered rate limiting (`@nestjs/throttler`).
  - Request correlation & structured logging (redacting cookies, OTPs, tokens, and PII).
- **Domain Modules:**
  - `AuthModule` — Google OIDC token verifier, OTP challenge/verify flow, explicit account linking, HTTP-only session cookie lifecycle.
  - `UsersModule` — Profile, phone verification status, address book, customer wishlist.
  - `CatalogModule` — Categories, products, variants, customization definitions, media gallery (images + videos), search/filtering/sorting.
  - `TestimonialsModule` — Customer satisfaction stories and verified showcase photos/videos managed by admin.
  - `InventoryModule` — Stock reservation/decrement inside order transaction, restore on approved cancellation.
  - `CartModule` — Persistent customer cart and guest-to-customer merge logic.
  - `CheckoutModule` — Server-side total calculation, shipping & tax rules, idempotency enforcement, order creation.
  - `OrdersModule` — Customer order reads, order status state machine, admin status updates, status history.
  - `DeliveryEstimatesModule` — Admin-only delivery estimate creation/updates and estimate revision history.
  - `CancellationsModule` — Customer cancellation request submission + admin approve/reject workflow.
  - `PaymentsModule` — Direct-to-Admin mobile/UPI transfer instructions, customer UTR proof submission, Admin verification/rejection, and refund UTR tracking.
  - `NotificationsModule` — Outbox/event listener sending email/SMS alerts for order milestones.
  - `MediaModule` — File validation (MIME + magic bytes + size limit) and local/R2 object storage adapter.
  - `AdminModule` & `AuditModule` — Admin KPIs, customer management, immutable audit logging.

---

## 3. Data Tier (`Supabase Managed PostgreSQL + Prisma`)

- Normalized relational schema with foreign keys, unique constraints (`slug`, `sku`, `idempotencyKey`, `(provider, providerSubject)`), soft-delete flags (`deletedAt` / `archivedAt`) on catalog/user records, and explicit `Prisma.$transaction` boundaries around checkout, inventory updates, and cancellation approvals.
- Transactional Outbox table (`NotificationOutbox` / `DomainEvent`) ensures notification delivery attempts can be retried safely without requiring Kafka at launch.
