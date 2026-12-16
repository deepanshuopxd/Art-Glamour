# Entity Relationships & Integrity Rules — Art Glamour

> **Document Status:** Phase 03 — Relational Schema Implemented in `apps/api/prisma/schema.prisma` & `0001_init/migration.sql`  
> **Last Updated:** 2026-12-14

---

## 1. Core Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ UserIdentity : "has auth providers"
    User ||--o{ Session : "holds active sessions"
    User ||--o{ Address : "saves shipping addresses"
    User ||--o| Cart : "owns active cart"
    User ||--o{ Order : "places orders"
    User ||--o{ CancellationRequest : "submits requests"

    Category ||--o{ Product : "organizes"
    Product ||--o{ ProductMedia : "displays images/videos"
    Product ||--o{ ProductVariant : "offers variants"
    Product ||--o{ Inventory : "tracks availability"

    Cart ||--o{ CartItem : "contains"
    Order ||--o{ OrderItem : "snapshots purchased items"
    Order ||--o{ OrderStatusHistory : "records transitions"
    Order ||--o{ DeliveryEstimateHistory : "tracks admin ETA revisions"
    Order ||--o{ CancellationRequest : "receives request-only cancellations"
    Order ||--o{ Payment : "records verified payments"
    Order ||--o| Shipment : "tracks real courier dispatch"
    CancellationRequest ||--o| RefundRecord : "links refund when approved"
```

---

## 2. Key Referential & Integrity Constraints

1. **Snapshot Protection on Orders:** `OrderItem` stores `titleSnapshot`, `variantSnapshot`, `unitPricePaise`, and `customizationSnapshot`, and `Order` stores `shippingAddressSnapshot` and `verifiedPhoneSnapshot`. Editing or archiving a product/address later **never alters historical orders**.
2. **Preventing Duplicate Orders:** Unique composite index on `(userId, idempotencyKey)` in `Order`.
3. **Preventing Duplicate Payment References:** Unique index on `utrReference` in `Payment` plus transactional row checks before transitioning `Order.paymentStatus` to `PAID`.
4. **Preventing Concurrent Cancellation Spam:** Application transaction checking for an active `PENDING` `CancellationRequest` per order.
5. **Preventing Account Takeover on Linking:** `UserIdentity` enforces uniqueness on `(provider, providerSubject)` and `User.phone` enforces uniqueness across active accounts.
6. **High-Value Query Indexes:**
   - `Product(categoryId, status, isFeatured)`
   - `Order(userId, createdAt DESC)` and `Order(status, createdAt DESC)`
   - `OtpChallenge(phone, createdAt DESC)`
   - `NotificationOutbox(status, createdAt)`
   - `AuditLog(resourceType, resourceId, createdAt DESC)`
