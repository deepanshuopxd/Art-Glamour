# Admin-Controlled Delivery Estimates — Art Glamour

> **Document Status:** Phase 00 — Critical Business Workflow Spec (Not Yet Implemented)  
> **Last Updated:** 2026-12-14

---

## 1. Business Rationale

Custom handmade resin art (especially floral/varmala preservation and engraved nameplates) requires curing cycles, moisture drying, and artisan inspection that vary by order complexity and studio queue. Therefore, **delivery dates must never be guessed or fabricated by automated logic**.

---

## 2. Operational Rules

1. **Initial State:** On order creation, `currentEstimatedDeliveryAt` is `null` (displaying *"Awaiting Studio Confirmation"* alongside the product's general craft lead-time note) unless an explicit admin-configured studio rule is enabled.
2. **Admin Set & Update:**
   - Administrator sets or updates the estimated delivery date via the Admin Order detail screen.
   - When production is delayed, Admin updates the date and provides:
     - **Internal Reason** (required, visible only to administrators).
     - **Customer-Visible Explanation** (optional polite message shown on the customer's tracking view).
3. **Immutable Estimate History:**
   - Every update appends a `DeliveryEstimateHistory` row storing `previousEstimateAt`, `newEstimateAt`, `internalReason`, `customerNote`, `changedByAdminId`, and `createdAt`.
4. **Customer Visibility & Notification:**
   - Customers always see the latest approved estimate (`currentEstimatedDeliveryAt`) and `customerNote` on `/orders/[id]`.
   - Changing the estimate queues a `DELIVERY_ESTIMATE_UPDATED` customer notification.
