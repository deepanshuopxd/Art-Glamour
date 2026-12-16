# Order Lifecycle — Art Glamour

> **Document Status:** Phase 00 — Planned Order Lifecycle (Not Yet Implemented)  
> **Last Updated:** 2026-12-14

---

## 1. Order Status Stages

| Stage | Meaning | Who Can Trigger |
| :--- | :--- | :--- |
| `ORDER_PLACED` | Order submitted; awaiting payment confirmation or studio review | Customer Checkout (`CheckoutService`) |
| `ORDER_CONFIRMED` | Direct UPI payment receipt verified by studio | Admin (`PaymentsService`) |
| `IN_PRODUCTION` | Resin pouring, floral drying/arrangement, curing, or finishing in progress | Admin |
| `READY_FOR_DISPATCH` | Cured, inspected, and packed safely for courier pickup | Admin |
| `SHIPPED` | Handed to shipping carrier (real tracking ID attached when available) | Admin |
| `DELIVERED` | Successfully delivered to customer | Admin / Verified Carrier Webhook |
| `CANCELLED` | Order cancelled **solely** after Admin approves a `CancellationRequest` | Admin (`CancellationsService`) |

---

## 2. Safeguards

- **Accurate Visibility:** Timeline UI highlights only statuses actually recorded in `OrderStatusHistory`; never fabricates tracking numbers or future completion timestamps.
- **Notifications:** Each major transition inserts a `NotificationOutbox` event so customers receive timely email/SMS alerts when configured.
