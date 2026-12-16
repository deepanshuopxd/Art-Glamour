-- Enable Row Level Security on all tables exposed in the public schema.
-- Art Glamour accesses Postgres exclusively through the NestJS backend (Prisma server connection),
-- so leaving zero permissive anon/authenticated policies prevents direct PostgREST exposure.

ALTER TABLE "public"."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."UserIdentity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."OtpChallenge" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Address" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."ProductMedia" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."ProductVariant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Inventory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."WishlistItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Testimonial" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Cart" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."CartItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."OrderStatusHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."DeliveryEstimateHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."CancellationRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."RefundRecord" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."Shipment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."NotificationOutbox" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."CustomOrderInquiry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."_prisma_migrations" ENABLE ROW LEVEL SECURITY;
