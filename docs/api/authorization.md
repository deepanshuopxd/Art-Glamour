# Authorization & Access Control — Art Glamour

> **Document Status:** Phase 04 — `SessionGuard`, `RolesGuard`, `PhoneVerifiedGuard`, `CsrfOriginGuard` & Protected `/api/v1/admin/overview` Implemented and Tested  
> **Last Updated:** 2026-12-14

---

## 1. Role Hierarchy & Enforcement

- **Backend-Enforced RBAC:** UI hiding is cosmetic only. Every protected NestJS route uses `SessionGuard` plus either resource ownership validation or `RolesGuard` / `PermissionsGuard`.
- **Roles:**
  - `CUSTOMER`: Access solely to own profile, addresses, cart, wishlist, orders, and cancellation request submission.
  - `ADMIN`: Full operational management of catalog, inventory, orders, delivery estimates, cancellation decisions, testimonials, and customer support views.
  - `SUPER_ADMIN`: All `ADMIN` permissions plus managing admin role assignments and critical system configuration.

---

## 2. Critical Authorization Invariants

1. **IDOR Prevention on Orders & Addresses:** Queries for `/orders/:id` and `/account/addresses/:id` always filter by `AND userId = session.userId` (unless caller has verified `ADMIN` role on `/admin/*`).
2. **Customer Cancellation Restriction:** No endpoint exists for a customer to set `Order.status = CANCELLED`. Customers can only `POST /api/v1/orders/:id/cancellation-request`.
3. **Admin Delivery Estimate Exclusivity:** Only `ADMIN` / `SUPER_ADMIN` endpoints can write `Order.currentEstimatedDeliveryAt` and `DeliveryEstimateHistory`.
4. **Admin Authentication Hardening:**
   - Dedicated admin login / step-up verification check.
   - Shorter admin session TTL + strict IP/rate limiting + mandatory `AuditLog` entries for every write action.
   - TOTP-based MFA support planned for Admin accounts in Phase 04/07.
