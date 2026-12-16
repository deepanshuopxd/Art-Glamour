# Payment & Refund Workflow — Art Glamour

> **Document Status:** Phase 01 — Owner-Approved Specification (Direct-to-Admin INR Payment; No Automated Gateway Integration)  
> **Last Updated:** 2026-12-14

---

## 1. Approved Business Payment Model

Per the business owner's explicit decision:
- **Primary Currency:** Indian Rupees (`INR ₹`), stored in integer paise (`100 paise = ₹1`).
- **No Automated Payment Gateway (No Razorpay / Stripe):** Payments are made **directly to the business owner's configured mobile/UPI number** (or QR/UPI ID derived from admin settings).
- **Zero Fake Payment Simulation:** The application never invents gateway credentials or marks an order `PAID` automatically on frontend click.

---

## 2. Step-by-Step Direct Payment & Verification Flow

1. **Server-Computed Checkout Total:**
   - Backend calculates `subtotalMinor + shippingMinor + taxMinor = totalMinor` strictly from database prices inside a transaction.
   - Order is created with `status = ORDER_PLACED` and `paymentStatus = PENDING_VERIFICATION` (or `AWAITING_PAYMENT` until reference submitted).
2. **Customer Direct Transfer Instructions:**
   - Checkout confirmation displays the exact server-verified INR amount (`₹X,XXX`), Order Number (`AG-YYYY-XXXX`), and the Studio's configured payment phone number / UPI ID (`ADMIN_PAYMENT_PHONE` / `ADMIN_PAYMENT_UPI_ID` loaded from secure config, never hardcoded fake data).
   - Customer completes the UPI / mobile transfer externally and submits their **Transaction / UTR Reference ID** (and optional payment confirmation note/screenshot) via `POST /api/v1/orders/:id/payment-proof`.
3. **Administrator Server-Side Verification:**
   - The Studio Admin reviews the submitted UTR reference and incoming bank/UPI alert in `/admin/orders`.
   - Only an authorized Administrator can verify receipt and confirm payment via `PATCH /api/v1/admin/orders/:id/verify-payment` (`PAID` -> advances order to `ORDER_CONFIRMED`), or mark `PAYMENT_REJECTED` with a clear reason if funds were not received.
   - Every verification or rejection writes an immutable `AuditLog` and triggers a customer notification.
4. **Refund Workflow (On Approved Cancellations):**
   - If an already-`PAID` order has its cancellation request approved by Admin, a `RefundRecord` (`PENDING` -> `COMPLETED` once owner transfers refund manually via UPI/bank and records the refund UTR reference) is logged and shown to the customer.
