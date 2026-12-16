# Art Glamour — Functional & Non-Functional Requirements

> **Document Status:** Phase 00 — Baseline Requirements Specification (Target State; Not Yet Implemented)  
> **Last Updated:** 2026-12-14

---

## 1. User Roles

| Role | Description | Access Scope |
| :--- | :--- | :--- |
| **Guest Visitor** | Unauthenticated shopper | Storytelling landing page, catalog, search, filters, product details, local cart, policy pages |
| **Customer** | Authenticated buyer (Google OAuth and/or Phone OTP) | Saved cart sync, checkout (requires verified phone), address book, order history, order timeline, delivery estimates, cancellation requests, wishlist, notifications |
| **Administrator / Owner** | Business owner / authorized staff | Protected Admin Portal: analytics overview, product/category/media/video/review management, inventory, orders, delivery estimate updates, cancellation approval/rejection, customer lookup, audit logs |

---

## 2. Functional Requirements

### FR-1: Storytelling Landing Page & Brand Showcase (Pre-Login)
- Present an editorial storytelling sequence before requiring login:
  1. Hero narrative with Art Glamour logo, warm orange-white-cream visual theme, and primary CTA (*Explore Creations* / *Commission Custom Piece*).
  2. Craftsmanship journey (*Preserve Your Moments* -> *Hand-Poured Resin & Gold Foil* -> *Cured to Heirloom Gloss*).
  3. Curated showcase built around the real product categories from `Assests/` (Varmala Preservation, Floral Frames, Resin Jewellery, Nameplates, Ring Platters & Pooja Thalis).
  4. Dedicated sections ready for **Craft Process Videos** and **Customer Satisfaction Stories / Reviews** (gracefully displaying initial framework and admin-managed entries without fabricated fake reviews).
  5. Custom order workflow preview and trust commitments (made-to-order timelines, careful packaging, direct owner communication).

### FR-2: Product Catalog & Rich Product Details
- Filter by category, availability, price range, customizable vs. ready-to-ship, and sort (newest, featured, price asc/desc).
- Full-text keyword search across product titles, descriptions, and tags.
- Product Detail Page (PDP) supporting:
  - Image gallery + optional product/process video playback.
  - Variants (e.g., frame size, bangle size, color tone, gold/silver foil finish).
  - Customization fields configured per product (e.g., name engraving/vinyl text, event date, mantra/quote, custom flower preservation instructions).
  - Estimated crafting lead time range (configurable by admin; never invented automatically per order).
  - Wishlist toggle, quantity selector, add to cart, delivery & care policies, related products.

### FR-3: Shopping Cart & Server-Validated Checkout
- Currency: Indian Rupees (`INR ₹`), computed strictly in integer paise.
- Payment mode: Direct-to-Admin mobile/UPI transfer (no automated Razorpay/Stripe gateway); customer submits UTR/transaction reference and only authorized Admin confirms payment receipt on backend (`PAID`).
- Persistent cart for logged-in customers and local-storage cart merged carefully on login.
- **Zero trust in client pricing:** Backend always recomputes item base prices, variant price adjustments, shipping fees, configured taxes, and final order total inside a database transaction.
- **Idempotent checkout:** Use an `idempotencyKey` per checkout submission to prevent duplicate orders on double-clicks or network retries.
- **Verified phone requirement:** Checkout requires a verified customer mobile number (via OTP) even if the user signed in via Google OAuth.

### FR-4: Authentication, Phone OTP & Explicit Account Linking
- **Google OAuth 2.0 / OIDC:** Server-side validation of ID token (`iss`, `aud`, signature via Google JWKS, `exp`, `email_verified`). Does **not** mark phone number as verified.
- **Phone OTP Verification:** Separate identity proof via reliable OTP provider; limited TTL (e.g., 5 min), per-number & per-IP rate limiting, max verification attempts (e.g., 5), single-use hash storage, zero OTP plaintext logging in production.
- **Explicit Account Linking:** If a Google user enters a phone number that already belongs to another account (or vice versa), accounts are **never** silently merged. Proof of ownership of both identities (e.g., completing OTP while authenticated + explicit confirmation) is required.
- **Session Security:** HTTP-only, `Secure` (in HTTPS/production), `SameSite=Lax` cookies backed by revocable server-side session records (`sessions` table) with expiry and logout invalidation.

### FR-5: Order Tracking & Admin-Controlled Delivery Estimates
- Order states: `ORDER_PLACED`, `ORDER_CONFIRMED`, `IN_PRODUCTION`, `READY_FOR_DISPATCH`, `SHIPPED`, `DELIVERED`, `CANCELLED` (and `CANCELLATION_REQUESTED` flag/sub-state tracking via cancellation workflow).
- Only real shipping tracking numbers/carriers entered by admin or an integrated carrier are shown.
- **Delivery Estimates:**
  - Never auto-fabricated when an order is created unless an explicit business rule/lead-time configuration applies; admin can set, revise, or delay the estimated delivery date at any time.
  - Every change records: `previousEstimate`, `newEstimate`, `internalReason`, `customerVisibleNote`, `changedByAdminId`, `changedAt`.
  - Customers always see the latest approved estimate and customer-visible notes.

### FR-6: Request-Only Cancellation Workflow
- Customers **cannot** directly cancel any order via UI or API.
- Customers may submit a `CancellationRequest` on eligible orders (e.g., prior to `SHIPPED` / `DELIVERED`, per business rule) with a reason.
- Request states: `PENDING`, `APPROVED`, `REJECTED`.
- Only an authenticated `ADMIN` can approve or reject the request with an administrative reason (`decisionReason`).
- Approving a cancellation transitions the order to `CANCELLED`, restores inventory where applicable, logs audit records, triggers customer notification, and initiates/records payment refund workflow if paid.

### FR-7: Administration System
- Separate protected `/admin` route group backed by strict backend `AdminGuard` + RBAC permissions + optional MFA/step-up verification + comprehensive `AuditLog`.
- Admin capabilities:
  - Dashboard KPIs (orders by status, pending cancellations, product count, revenue from verified `PAID` orders only).
  - Full CRUD + archive (soft delete) for products, categories, variants, customization schemas, media (images & videos), and customer satisfaction testimonials.
  - Order queue with search, status transitions, delivery estimate management, internal notes, and tracking info.
  - Cancellation review queue (approve/reject + refund status tracking).
  - Customer directory (read-only sensitive auth fields hidden: zero OTP hashes, zero token secrets).

---

## 3. Non-Functional Requirements

- **Security:** OWASP-aligned defenses against SQLi (Prisma parameterized queries), XSS (React escaping + CSP headers), CSRF (SameSite cookies + CSRF token/origin validation for state mutations), IDOR (owner/admin resource checks on every endpoint), brute force (rate limiting), upload spoofing (MIME + magic-byte validation + size caps), and webhook forgery (HMAC signature verification).
- **Performance & Responsiveness:** Mobile-first responsive UI tested across Mobile (375px), Tablet (768px), Laptop (1280px), and Desktop (1440px+); Next.js image optimization (`next/image`) and lazy-loaded video assets.
- **Maintainability:** Modular monolith backend (`apps/api`), App Router frontend (`apps/web`), shared TypeScript/Zod contracts (`packages/shared`), complete documentation updated after every phase.
- **Cost Discipline:** Zero paid infrastructure provisioned without explicit owner approval; free-tier / open-source defaults first.
