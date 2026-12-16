-- Pivot Art Glamour database schema to Google-only auth, WhatsApp-first product showcase,
-- manual admin-created orders matched by customer Gmail, and request-only cancellations.

-- 1. Drop unused Phone OTP, Cart, Direct-UPI Payment & Shipment tables
DROP TABLE IF EXISTS "CartItem";
DROP TABLE IF EXISTS "Cart";
DROP TABLE IF EXISTS "OrderItem";
DROP TABLE IF EXISTS "DeliveryEstimateHistory";
DROP TABLE IF EXISTS "RefundRecord";
DROP TABLE IF EXISTS "Payment";
DROP TABLE IF EXISTS "Shipment";
DROP TABLE IF EXISTS "NotificationOutbox";
DROP TABLE IF EXISTS "Address";
DROP TABLE IF EXISTS "OtpChallenge";

-- 2. Simplify User (Google Gmail only; remove phone & OTP fields)
DROP INDEX IF EXISTS "User_phone_key";
ALTER TABLE "User"
  DROP COLUMN IF EXISTS "phone",
  DROP COLUMN IF EXISTS "phoneVerifiedAt",
  ALTER COLUMN "email" SET NOT NULL;

-- 3. Narrow AuthProvider enum to GOOGLE only
ALTER TYPE "AuthProvider" RENAME TO "AuthProvider_old";
CREATE TYPE "AuthProvider" AS ENUM ('GOOGLE');
ALTER TABLE "UserIdentity"
  ALTER COLUMN "provider" TYPE "AuthProvider" USING ("provider"::text::"AuthProvider");
DROP TYPE "AuthProvider_old";

-- 4. Update Order BEFORE dropping PaymentStatus enum
ALTER TABLE "Order" DROP CONSTRAINT IF EXISTS "Order_userId_fkey";
DROP INDEX IF EXISTS "Order_userId_idempotencyKey_key";

ALTER TABLE "Order"
  DROP COLUMN IF EXISTS "idempotencyKey",
  DROP COLUMN IF EXISTS "paymentStatus",
  DROP COLUMN IF EXISTS "subtotalPaise",
  DROP COLUMN IF EXISTS "shippingPaise",
  DROP COLUMN IF EXISTS "taxPaise",
  DROP COLUMN IF EXISTS "shippingAddressSnapshot",
  DROP COLUMN IF EXISTS "verifiedPhoneSnapshot",
  DROP COLUMN IF EXISTS "currentEstimatedDeliveryAt",
  DROP COLUMN IF EXISTS "currentEstimateNote",
  ALTER COLUMN "userId" DROP NOT NULL,
  ALTER COLUMN "status" SET DEFAULT 'ORDER_CONFIRMED',
  ADD COLUMN "customerEmail" TEXT NOT NULL,
  ADD COLUMN "customerName" TEXT,
  ADD COLUMN "productId" TEXT,
  ADD COLUMN "productSummary" TEXT NOT NULL,
  ADD COLUMN "estimatedDeliveryAt" TIMESTAMP(3),
  ADD COLUMN "customerNotes" TEXT,
  ADD COLUMN "createdByAdminId" TEXT;

CREATE INDEX "Order_customerEmail_createdAt_idx" ON "Order"("customerEmail", "createdAt" DESC);

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Order_createdByAdminId_fkey" FOREIGN KEY ("createdByAdminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Order_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 5. Now safely drop unused enums after all dependent columns/tables are gone
DROP TYPE IF EXISTS "OtpPurpose";
DROP TYPE IF EXISTS "PaymentMode";
DROP TYPE IF EXISTS "PaymentStatus";
DROP TYPE IF EXISTS "RefundStatus";
DROP TYPE IF EXISTS "NotificationChannel";
DROP TYPE IF EXISTS "OutboxStatus";

-- 6. Align CancellationRequest FK cascade
ALTER TABLE "CancellationRequest" DROP CONSTRAINT IF EXISTS "CancellationRequest_userId_fkey";
ALTER TABLE "CancellationRequest"
  ADD CONSTRAINT "CancellationRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
