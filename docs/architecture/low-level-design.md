# Low-Level Design (LLD) — Art Glamour

> **Document Status:** Phase 00 — Target Low-Level Design Specification (Not Yet Implemented)  
> **Last Updated:** 2026-12-14

---

## 1. Order Status State Machine

Allowed server-enforced transitions (enforced in `OrdersService.transitionStatus()`):

```text
ORDER_PLACED
  ├──▶ ORDER_CONFIRMED
  │      ├──▶ IN_PRODUCTION
  │      │      ├──▶ READY_FOR_DISPATCH
  │      │      │      ├──▶ SHIPPED
  │      │      │      │      └──▶ DELIVERED (terminal)
  │      │      │      └──▶ CANCELLED (only via Admin Cancellation Approval)
  │      │      └──▶ CANCELLED (only via Admin Cancellation Approval)
  │      └──▶ CANCELLED (only via Admin Cancellation Approval)
  └──▶ CANCELLED (only via Admin Cancellation Approval)
```

**Invariants:**
- No direct transition from customer endpoints to `CANCELLED`.
- Backward jumps (e.g., `SHIPPED -> IN_PRODUCTION`) are rejected with `409 Conflict` (`INVALID_ORDER_TRANSITION`).
- Every valid transition atomically updates `Order.status` and appends an `OrderStatusHistory` row within a single Prisma transaction.

---

## 2. Cancellation & Refund Enforcement

- **Eligibility Check (Customer Submission):**
  - Order must belong to `requestingUserId`.
  - Order status must be in `['ORDER_PLACED', 'ORDER_CONFIRMED', 'IN_PRODUCTION', 'READY_FOR_DISPATCH']` (cannot request cancellation once `SHIPPED`, `DELIVERED`, or already `CANCELLED`).
  - Only one `PENDING` `CancellationRequest` may exist per order at any time (enforced in transaction + DB partial unique constraint/check).
- **Admin Decision (`PATCH /api/v1/admin/cancellations/:id/decision`):**
  - Guarded by `AdminGuard` + `CANCEL_REQUEST_REVIEW` permission.
  - Requires `decision: 'APPROVE' | 'REJECT'` and non-empty `decisionReason`.
  - On `APPROVE`:
    1. Marks `CancellationRequest.status = 'APPROVED'`, `reviewedByAdminId`, `reviewedAt`, `decisionReason`.
    2. Transitions `Order.status = 'CANCELLED'` and inserts `OrderStatusHistory`.
    3. Restores stock (`Inventory.quantityAvailable`) for non-custom stock-tracked items.
    4. If `Payment.status === 'PAID'`, creates a `RefundRecord` (`PENDING` / calls `PaymentProvider.createRefund(...)`).
    5. Writes `AuditLog` and queues customer notification.

---

## 3. Delivery Estimate Revision Mechanics

- **Endpoint:** `POST /api/v1/admin/orders/:orderId/delivery-estimate` (Admin-only).
- **Transaction Steps:**
  1. Read current `Order.currentEstimatedDeliveryAt`.
  2. Insert `DeliveryEstimateHistory` with:
     - `previousEstimateAt` (nullable for initial estimate)
     - `newEstimateAt`
     - `internalReason` (required, admin-only)
     - `customerNote` (optional, shown on customer timeline)
     - `changedByAdminId`
  3. Update `Order.currentEstimatedDeliveryAt = newEstimateAt` and `Order.currentEstimateNote = customerNote`.
  4. Write `AuditLog` and enqueue `DELIVERY_ESTIMATE_UPDATED` notification.

---

## 4. OTP Throttling & Brute-Force Protection

- Generate 6-digit CSPRNG OTP (`crypto.randomInt(100000, 1000000)` when handled directly, or verify Firebase Phone Auth signed ID token).
- Store only `HMAC-SHA256(otp, OTP_PEPPER)` in `OtpChallenge.codeHash` — never plaintext.
- Enforced limits:
  - Resend cooldown: `60 seconds` per `(phone, purpose)`.
  - Max sends per phone: `5 challenges / hour`.
  - Expiry (`expiresAt`): `5 minutes`.
  - Max verification attempts (`maxAttempts`): `5`; reaching limit marks challenge `LOCKED`.
  - Atomic consumption (`consumedAt = NOW()` inside conditional update `WHERE consumedAt IS NULL`) prevents replay race conditions.

---

## 5. Checkout Idempotency & Total Integrity

- Client generates UUID `idempotencyKey` per checkout session attempt.
- `CheckoutService.placeOrder()`:
  1. Checks `Order` where `(userId, idempotencyKey)` exists; if found, returns existing order safely without double-charging or double-ordering.
  2. Verifies customer has `phoneVerifiedAt !== null`.
  3. Locks/reads `Product` & `ProductVariant` prices and `Inventory` inside `prisma.$transaction`.
  4. Validates customization payload against `Product.customizationSchema`.
  5. Computes `subtotal`, `shippingFee`, `taxAmount`, and `totalAmount` strictly server-side (stored in integer minor units, e.g., paise/cents, to avoid floating-point drift).
  6. Creates `Order`, `OrderItem[]` (snapshotting title, unit price, customization JSON), initial `OrderStatusHistory`, `Payment` (`PENDING`), clears `CartItems`, and decrements stock atomically.
