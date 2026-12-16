# Database Schema Plan — Art Glamour

> **Document Status:** Live on Hosted Supabase PostgreSQL (`art_glamour`, 16 `public` Tables with RLS Enabled via `0003_whatsapp_showcase_pivot`)  
> **Last Updated:** 2026-12-15

---

## 1. Design Conventions

- **Database Engine:** Supabase Managed PostgreSQL via Prisma ORM (`DATABASE_URL` + `DIRECT_URL`).
- **Primary Keys:** `UUID` (`@id @default(uuid())`) for security against sequential ID enumeration in public URLs (plus human-readable `orderNumber` like `AG-2026-0001` for orders).
- **Monetary Values:** Stored strictly as **integers in minor currency units** (`Int`, e.g., paise for `INR`) alongside `currency` (`"INR"` default) to guarantee zero floating-point rounding discrepancies.
- **Timestamps & Soft Deletion:** Every entity includes `createdAt` and `updatedAt`; core catalog/user entities include `deletedAt` / `isArchived` where referential integrity with past orders must be preserved.

---

## 2. Core Entities & Key Columns (Planned)

### Identity, Auth & Security
- **`User`**: `id`, `email` (unique, nullable for phone-only users), `name`, `phone` (unique, nullable), `phoneVerifiedAt`, `role` (`CUSTOMER | ADMIN | SUPER_ADMIN`), `isActive`, `deletedAt`, `createdAt`, `updatedAt`.
- **`UserIdentity`**: `id`, `userId`, `provider` (`GOOGLE | PHONE_OTP`), `providerSubject` (Google `sub` or verified E.164 phone), `email`, `createdAt`. Unique on `(provider, providerSubject)`.
- **`OtpChallenge`**: `id`, `phone`, `purpose` (`LOGIN | VERIFY_PHONE | LINK_PHONE`), `codeHash`, `attempts`, `maxAttempts`, `expiresAt`, `consumedAt`, `lockedAt`, `ipAddress`, `createdAt`.
- **`Session`**: `id`, `userId`, `tokenHash` (unique), `expiresAt`, `revokedAt`, `userAgent`, `ipAddress`, `createdAt`.
- **`Address`**: `id`, `userId`, `fullName`, `phone`, `line1`, `line2`, `city`, `state`, `postalCode`, `country`, `isDefault`, `deletedAt`.

### Catalog, Media & Customer Satisfaction
- **`Category`**: `id`, `name`, `slug` (unique), `description`, `imageUrl`, `sortOrder`, `isActive`, `deletedAt`.
- **`Product`**: `id`, `categoryId`, `title`, `slug` (unique), `sku` (unique), `description`, `careInstructions`, `basePriceMinor`, `isCustomizable`, `customizationSchema` (JSONB defining custom fields like `nameText`, `eventDate`, `flowerPreservationType`), `leadTimeNote` (display text like *"7–14 days crafting"*, never auto-invented as a guaranteed order ETA), `status` (`DRAFT | ACTIVE | ARCHIVED`), `isFeatured`, `isBestSeller`, `deletedAt`.
- **`ProductMedia`**: `id`, `productId`, `type` (`IMAGE | VIDEO`), `url`, `thumbnailUrl`, `altText`, `sortOrder`, `isPrimary`.
- **`ProductVariant`**: `id`, `productId`, `name` (e.g., *"12x16 inch Frame"*, *"2.4 Bangle Size"*), `sku` (unique), `priceDeltaMinor`, `isActive`.
- **`Inventory`**: `id`, `productId`, `variantId` (unique nullable), `quantityAvailable`, `reservedQuantity`, `trackStock` (boolean; false for made-to-order custom items if infinite craft slots, or capped by capacity).
- **`WishlistItem`**: `id`, `userId`, `productId`, `createdAt`. Unique `(userId, productId)`.
- **`Testimonial`**: `id`, `customerName`, `location`, `productId` (nullable), `quote`, `mediaUrl`, `mediaType` (`IMAGE | VIDEO`), `rating`, `isPublished`, `sortOrder`, `createdAt`.

### Cart & Checkout
- **`Cart`**: `id`, `userId` (unique), `updatedAt`.
- **`CartItem`**: `id`, `cartId`, `productId`, `variantId` (nullable), `quantity`, `customizationData` (JSONB).

### Orders, Delivery Estimates, Cancellations & Payments
- **`Order`**: `id`, `orderNumber` (unique), `userId`, `idempotencyKey`, `status` (`ORDER_PLACED | ORDER_CONFIRMED | IN_PRODUCTION | READY_FOR_DISPATCH | SHIPPED | DELIVERED | CANCELLED`), `paymentStatus` (`PENDING | PAID | FAILED | REFUND_PENDING | REFUNDED | PARTIALLY_REFUNDED`), `subtotalMinor`, `shippingMinor`, `taxMinor`, `totalMinor`, `currency`, `shippingAddressSnapshot` (JSONB), `verifiedPhoneSnapshot`, `currentEstimatedDeliveryAt` (nullable until set by admin), `currentEstimateNote` (nullable), `internalAdminNotes`, `createdAt`, `updatedAt`. Unique `(userId, idempotencyKey)`.
- **`OrderItem`**: `id`, `orderId`, `productId`, `variantId` (nullable), `titleSnapshot`, `variantSnapshot`, `unitPriceMinor`, `quantity`, `lineTotalMinor`, `customizationSnapshot` (JSONB).
- **`OrderStatusHistory`**: `id`, `orderId`, `fromStatus`, `toStatus`, `note`, `changedByUserId`, `createdAt`.
- **`DeliveryEstimateHistory`**: `id`, `orderId`, `previousEstimateAt` (nullable), `newEstimateAt`, `internalReason`, `customerNote`, `changedByAdminId`, `createdAt`.
- **`CancellationRequest`**: `id`, `orderId`, `userId`, `reason`, `status` (`PENDING | APPROVED | REJECTED`), `reviewedByAdminId`, `decisionReason`, `reviewedAt`, `createdAt`, `updatedAt`.
- **`Payment`**: `id`, `orderId`, `provider` (`RAZORPAY | STRIPE | MANUAL_UNCONFIGURED`), `providerOrderId`, `providerPaymentId`, `amountMinor`, `currency`, `status`, `rawWebhookMetadata` (sanitized JSONB), `verifiedAt`, `createdAt`.
- **`RefundRecord`**: `id`, `orderId`, `paymentId`, `cancellationRequestId`, `providerRefundId`, `amountMinor`, `status` (`PENDING | PROCESSING | SUCCEEDED | FAILED`), `reason`, `processedByAdminId`, `createdAt`, `updatedAt`.
- **`Shipment`**: `id`, `orderId`, `carrierName`, `trackingNumber`, `trackingUrl`, `shippedAt`, `deliveredAt`, `updatedByAdminId`.

### Operations & Security
- **`NotificationOutbox`**: `id`, `userId`, `orderId` (nullable), `channel` (`EMAIL | SMS | IN_APP`), `eventType`, `payload` (JSONB), `status` (`PENDING | SENT | FAILED`), `attempts`, `lastError`, `sentAt`, `createdAt`.
- **`AuditLog`**: `id`, `actorUserId`, `actorRole`, `action`, `resourceType`, `resourceId`, `metadata` (JSONB), `ipAddress`, `userAgent`, `createdAt`.
