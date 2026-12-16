# Module Dependencies — Art Glamour

> **Document Status:** Phase 03 — Core Foundation Modules (`PrismaModule`, `HealthModule`, `CategoriesModule`, `ProductsModule`, `TestimonialsModule`, `InquiriesModule`) Implemented (`apps/api`); Auth/Orders/Admin Modules Pending Phases 04–07  
> **Last Updated:** 2026-12-14

---

## 1. Dependency Rules

- **No circular module dependencies** inside `apps/api`.
- Shared primitives (`PrismaModule`, `ConfigModule`, `AuditModule`, `MediaModule`, `NotificationsModule`) sit at the foundation layer.
- Domain modules communicate via well-defined NestJS service interfaces or outbox domain events rather than reaching directly into another module's internal Prisma queries where encapsulation applies.

---

## 2. Backend Module Dependency Matrix

| Module | Depends On | Exposes To |
| :--- | :--- | :--- |
| `PrismaModule` (Global) | Config | All data-access modules |
| `AuditModule` | `PrismaModule` | `Auth`, `Orders`, `DeliveryEstimates`, `Cancellations`, `Catalog`, `Admin` |
| `MediaModule` | Config, Storage Adapter | `Catalog`, `Testimonials`, `Admin` |
| `NotificationsModule` | `PrismaModule`, Email/SMS Adapter | `Orders`, `DeliveryEstimates`, `Cancellations`, `Payments` |
| `AuthModule` | `PrismaModule`, `UsersModule`, `AuditModule`, OAuth/OTP Providers | All authenticated controllers (`SessionGuard`, `AdminGuard`) |
| `UsersModule` | `PrismaModule`, `AuditModule` | `Auth`, `Checkout`, `Orders`, `Admin` |
| `CatalogModule` | `PrismaModule`, `MediaModule` | `Inventory`, `Cart`, `Checkout`, `Admin` |
| `InventoryModule` | `PrismaModule` | `Checkout`, `Cancellations`, `Admin` |
| `CartModule` | `PrismaModule`, `CatalogModule` | `Checkout` |
| `PaymentsModule` | `PrismaModule`, `NotificationsModule`, Payment Adapter | `Checkout`, `Cancellations`, `Admin` |
| `OrdersModule` | `PrismaModule`, `NotificationsModule`, `AuditModule` | `Checkout`, `DeliveryEstimates`, `Cancellations`, `Admin` |
| `DeliveryEstimatesModule` | `PrismaModule`, `OrdersModule`, `NotificationsModule`, `AuditModule` | `Admin` |
| `CancellationsModule` | `PrismaModule`, `OrdersModule`, `InventoryModule`, `PaymentsModule`, `NotificationsModule`, `AuditModule` | Customer Orders UI & `Admin` |
| `TestimonialsModule` | `PrismaModule`, `MediaModule` | Public Landing/Storefront & `Admin` |
| `AdminModule` | `Orders`, `Catalog`, `Users`, `DeliveryEstimates`, `Cancellations`, `AuditModule` | `/api/v1/admin/*` routes |

---

## 3. Shared Package (`packages/shared`)

Both `apps/web` and `apps/api` depend on `packages/shared` (read-only contract package, zero Node/Browser-specific runtime APIs) for:
- Enum definitions (`OrderStatus`, `CancellationStatus`, `PaymentStatus`, `UserRole`)
- Zod input schemas (address, customization fields, cancellation request reason, admin product creation)
- Currency formatting helpers (minor integer units -> display string)
- Allowed order transition constants
