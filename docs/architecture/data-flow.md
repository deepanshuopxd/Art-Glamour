# Data Flow — Art Glamour

> **Document Status:** Phase 00 — Planned Data Flow Specification (Not Yet Implemented)  
> **Last Updated:** 2026-12-14

---

## 1. Public Storefront & Storytelling Flow

```text
Visitor Browser
  │ GET / (Storytelling Landing Page) or GET /shop
  ▼
Next.js App Router (Server Components)
  │ Fetches published categories, featured products, testimonials, media URLs
  ▼
NestJS API (/api/v1/products, /api/v1/categories, /api/v1/testimonials)
  │ Queries PostgreSQL (published, non-archived rows only)
  ▼
Returns sanitized DTOs + CDN/Media URLs (no internal stock costs, no admin notes)
```

---

## 2. Authentication & Phone Verification Flow

```text
User clicks "Continue with Google"
  ├─▶ Google OAuth / OIDC returns ID Token
  ├─▶ POST /api/v1/auth/google { idToken }
  ├─▶ API verifies signature, aud, iss, exp
  ├─▶ Creates/fetches User + UserIdentity(GOOGLE) -> phoneVerifiedAt remains NULL if unverified
  └─▶ Sets HTTP-only Session Cookie

Before Checkout (if phoneVerifiedAt is NULL)
  ├─▶ POST /api/v1/auth/otp/request { phone } (Rate-limited)
  ├─▶ API creates OtpChallenge (hashed) & sends SMS via OTP Provider
  ├─▶ POST /api/v1/auth/otp/verify { phone, otp }
  ├─▶ If phone belongs to another user -> triggers explicit Account Linking confirmation flow
  └─▶ Sets User.phone = phone, User.phoneVerifiedAt = NOW()
```

---

## 3. Order Placement, Estimate Updates & Cancellation Flow

```text
Checkout Submit (with idempotencyKey)
  └─▶ API validates verified phone, address, stock, customization JSON
      └─▶ Recomputes total on server -> Creates Order (ORDER_PLACED) + Payment (PENDING)
          └─▶ Payment Gateway Checkout / Webhook
              └─▶ API verifies HMAC signature -> Marks Payment PAID -> Updates Order (ORDER_CONFIRMED)

Admin Updates Delivery Estimate
  └─▶ POST /api/v1/admin/orders/:id/delivery-estimate
      └─▶ Writes DeliveryEstimateHistory + Updates Order.currentEstimatedDeliveryAt + Notifies Customer

Customer Requests Cancellation
  └─▶ POST /api/v1/orders/:id/cancellation-request
      └─▶ Creates CancellationRequest (PENDING) -> Order stays active until Admin reviews
          └─▶ Admin Approves or Rejects via /api/v1/admin/cancellations/:reqId/decision
              ├─▶ APPROVED: Order -> CANCELLED, restores inventory, initiates refund if PAID, notifies customer
              └─▶ REJECTED: Request -> REJECTED with reason, Order continues normally, notifies customer
```
