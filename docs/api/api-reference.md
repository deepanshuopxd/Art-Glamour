# API Reference — Art Glamour

> **Document Status:** Phase 05 Completed — All Customer, Catalog, Showcase, Order, Cancellation & Admin Endpoints Implemented (`apps/api`)  
> **Last Updated:** 2026-12-15

---

## 1. Conventions

- **Base Prefix:** `/api/v1`
- **Format:** JSON (`Content-Type: application/json`), UTF-8.
- **Error Shape:** `{ "statusCode": number, "code": string, "message": string, "errors"?: Array<{ field, message }>, "requestId": string, "timestamp": string }`
- **Authentication:** Separate HTTP-only revocable cookie sessions:
  - Customer: `ag_session` (Google OAuth 2.0 / OIDC)
  - Owner Admin: `ag_admin_session` (Google OAuth 2.0 strictly restricted to up to 2 Gmail accounts in `ADMIN_ALLOWED_EMAILS`)
- **CSRF Protection:** `CsrfOriginGuard` checks `Origin` / `Referer` on cookie-authenticated state-changing requests.
- **Pagination:** `?page=1&limit=20` (`limit <= 48`) returning `{ items, meta: { page, limit, total, totalPages } }`.

---

## 2. Implemented Endpoints

### Health & Public Catalog
- `GET /api/v1/health` — Service readiness, `INR` showcase mode, studio WhatsApp number (`7060821370`), and Supabase DB connectivity check
- `GET /api/v1/health/supabase` — Live PostgreSQL public table inspection & `art-glamour-media` Storage bucket check
- `GET /api/v1/categories` — Active categories sorted by `sortOrder` with active product counts (60s auto-invalidated `CatalogCacheService`)
- `GET /api/v1/categories/:slug` — Single category lookup (validated slug param)
- `GET /api/v1/products` — Filter (`category`, `search`, `availability`, `minPrice`, `maxPrice`, `customizable`), sort (`featured`, `price_asc`, `price_desc`, `newest`), paginated (`page`, `limit <= 48`)
- `GET /api/v1/products/:slug` — Product detail, multi-image gallery (`media`), variants, customization schema, related items
- `GET /api/v1/testimonials` — Published customer satisfaction stories (`IMAGE`) & studio craft videos (`VIDEO`) displayed live on `/`
- `POST /api/v1/custom-inquiries` — Validated bespoke commission enquiry submission

### Authentication (Google OAuth Only)
- `POST /api/v1/auth/google` — Verify Google OIDC ID token, establish customer `ag_session` cookie
- `GET /api/v1/auth/session` — Optional customer session probe (`200 { authenticated, user }` cleanly without `401`)
- `GET /api/v1/auth/me` — Strictly guarded customer profile (`SessionGuard`)
- `POST /api/v1/auth/logout` — Revoke customer session & clear `ag_session`
- `POST /api/v1/auth/admin/google` — Verify Google OIDC ID token & `ADMIN_ALLOWED_EMAILS` allowlist; issue `ag_admin_session`
- `GET /api/v1/auth/admin/me` — Strictly guarded owner profile (`AdminGuard`)
- `POST /api/v1/auth/admin/logout` — Revoke admin session & clear `ag_admin_session`

### Customer Orders & Request-Only Cancellations (`SessionGuard`)
- `GET /api/v1/orders/my` — Orders linked to the authenticated customer's Gmail address, including 6-stage `statusHistory` (with `[ETA: ...]` history) and `cancellationRequests` (`internalAdminNotes` never exposed)
- `POST /api/v1/orders/:id/cancellation-request` — Submit customer cancellation reason (`PENDING` only; never directly cancels order; cross-customer access returns `404`)

### Protected Admin API (`/api/v1/admin/*` — Requires `AdminGuard`)
- `GET /api/v1/admin/overview` — Showcase product count, order metrics (including active `SHIPPED` count), pending cancellation requests, and non-cancelled active INR total
- `GET /api/v1/admin/products` — Active/draft products (primary + secondary `galleryUrls`) and categories
- `POST /api/v1/admin/products` — Create catalog product with primary & optional multi-image gallery URLs (invalidates catalog cache)
- `PATCH /api/v1/admin/products/:id` — Update price, visibility, details, or primary/gallery images (invalidates catalog cache)
- `DELETE /api/v1/admin/products/:id` — Archive & soft-delete product (invalidates catalog cache)
- `POST /api/v1/admin/media/signed-upload` — Issue signed Supabase Storage upload URL (`image/png`, `image/jpeg`, `image/webp`, `video/mp4`, `video/webm`)
- `GET /api/v1/admin/orders` — All orders with `statusHistory`, `cancellationRequests`, and registered customer Gmail accounts list (`registeredAccounts`)
- `POST /api/v1/admin/orders` — Create WhatsApp-confirmed order with unique `orderNumber` (`409 DUPLICATE_ORDER_ID`), catalog quick-fill or manual entry (`productId: null`), requiring an existing active registered Gmail account (`400 CUSTOMER_ACCOUNT_NOT_FOUND`)
- `PATCH /api/v1/admin/orders/:id` — Update order status (including owner-confirmed rewind from `DELIVERED`), INR total, `estimatedDeliveryAt`, `etaReason` / `statusNote` (`OrderStatusHistory` + `AuditLog`), and notes
- `GET /api/v1/admin/cancellations` — All customer cancellation requests (pending, approved, rejected)
- `POST /api/v1/admin/cancellations/:id/decision` — Owner `APPROVED` (moves order to `CANCELLED`) or `REJECTED` decision with audit record
- `GET /api/v1/admin/customers` — Registered customer directory with order counts, delivered counts, INR spend, and order summaries
- `GET /api/v1/admin/testimonials`, `POST /api/v1/admin/testimonials`, `PATCH /api/v1/admin/testimonials/:id`, `DELETE /api/v1/admin/testimonials/:id` — Manage landing page Studio Craft Videos & Customer Stories (auto-invalidates public showcase cache)
- `GET /api/v1/admin/inquiries`, `PATCH /api/v1/admin/inquiries/:id` — List bespoke commission enquiries & update status (`NEW`, `REVIEWED`, `QUOTED`, `ARCHIVED`)
- `GET /api/v1/admin/audit-logs` — Latest 100 security & operations audit records with actor email and JSON metadata
