# Request-Only Cancellation Workflow — Art Glamour

> **Document Status:** Phase 00 — Mandatory Business Rule Spec (Not Yet Implemented)  
> **Last Updated:** 2026-12-14

---

## 1. Strict Customer Restriction

- **Customers CANNOT directly cancel orders.**
- No frontend button or backend API allows a customer to transition an order directly to `CANCELLED`.

---

## 2. Step-by-Step Workflow

1. **Customer Submits Request:**
   - Customer opens an eligible order (before `SHIPPED`/`DELIVERED`/`CANCELLED`) and selects **Request Cancellation**.
   - Selects or enters a cancellation reason and confirms submission.
   - Backend creates `CancellationRequest` with `status = 'PENDING'` and sends `CANCELLATION_REQUEST_RECEIVED` notification.
   - Order remains in its current active state until reviewed.
2. **Admin Reviews Request:**
   - Admin views pending cancellation requests in `/admin/cancellations`.
   - Reviews order status (e.g., whether custom resin pouring has already begun), customer reason, and payment state.
3. **Admin Decision (`APPROVED` or `REJECTED`):**
   - Admin records mandatory `decisionReason`.
   - **If Approved:**
     - `CancellationRequest.status -> APPROVED`
     - `Order.status -> CANCELLED` + `OrderStatusHistory` entry
     - Stock restored if tracked
     - `RefundRecord` created / payment gateway refund initiated if `paymentStatus === 'PAID'`
     - `AuditLog` written + Customer notified (`CANCELLATION_APPROVED`)
   - **If Rejected:**
     - `CancellationRequest.status -> REJECTED`
     - Order continues active fulfillment
     - `AuditLog` written + Customer notified (`CANCELLATION_REJECTED`) with admin's explanation
