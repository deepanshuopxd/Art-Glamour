# Database Migrations Strategy — Art Glamour

> **Document Status:** Live on Hosted Supabase PostgreSQL (`art_glamour`, ref: `nrygayscvhrkshozgkre`)  
> **Last Updated:** 2026-12-15

---

## 1. Tooling & Rules

- **Database Provider (Owner Approved):** **Supabase Managed PostgreSQL** (SSL-required connections).
- **ORM & Migration Tool:** Prisma Migrate (`prisma migrate deploy`) wired via [`scripts/with-root-env.mjs`](../../scripts/with-root-env.mjs) so the single root `.env` drives all workspace Prisma commands:
  - `DATABASE_URL`: Supabase Transaction Pooler (`:6543?pgbouncer=true&sslmode=require`) for app runtime.
  - `DIRECT_URL`: Supabase Session Pooler (`:5432?sslmode=require`, IPv4-compatible) for Prisma migrations cleanly on standard IPv4 broadband.
- **Strict Policy:**
  - Every schema change produces a named, version-controlled SQL migration under `apps/api/prisma/migrations/`.
  - Never edit an already-applied migration; always create a forward migration.
  - Seed data (`apps/api/prisma/seed.ts`) uses idempotent `upsert` operations.

---

## 2. Live Deployment Status (`2026-12-15`)

- **Migrations Applied to Hosted `art_glamour` Project:**
  1. `0001_init/migration.sql` — Created all 25 Art Glamour application tables (`Category`, `Product`, `ProductMedia`, `ProductVariant`, `Inventory`, `User`, `UserIdentity`, `Session`, `OtpChallenge`, `Address`, `WishlistItem`, `Testimonial`, `Cart`, `CartItem`, `Order`, `OrderItem`, `OrderStatusHistory`, `DeliveryEstimateHistory`, `CancellationRequest`, `Payment`, `RefundRecord`, `Shipment`, `NotificationOutbox`, `AuditLog`, `CustomOrderInquiry`).
  2. `0002_supabase_rls_lockdown/migration.sql` — Enabled **Row Level Security (`ENABLE ROW LEVEL SECURITY`)** on public tables, blocking unauthenticated PostgREST Data API reads while preserving Prisma server access.
  3. `0003_whatsapp_showcase_pivot/migration.sql` — Removed Phone OTP (`OtpChallenge`, `OtpPurpose`, `PHONE_OTP`), Cart, and Direct-UPI tables; updated `User` (Google Gmail required, phone/OTP columns dropped) and `Order` (nullable `userId`, required lowercase `customerEmail`, `productId`, `productSummary`, `estimatedDeliveryAt`, `customerNotes`, `createdByAdminId`) for manual WhatsApp order creation & customer My Orders linking (`16` `public` tables active).
- **Catalog Seeded (`npm run prisma:seed --workspace=@art-glamour/api`):** `Seeded 6 categories and 8 products.`
- **Storage Bucket Created (`scripts/setup-supabase-storage.mjs`):** `art-glamour-media` (`public=true`, `50MiB` limit, allowed PNG/JPEG/WEBP images & MP4/WEBM videos).
