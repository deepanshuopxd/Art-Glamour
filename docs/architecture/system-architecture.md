# System Architecture — Art Glamour

> **Document Status:** Phase 02 — `apps/web` & `packages/shared` Implemented (`apps/api` Pending Phase 03)  
> **Last Updated:** 2026-12-14

---

## 1. Architectural Style: Modular Monolith

Art Glamour uses a **monorepo modular monolith** architecture:

- **Why not microservices?** At initial launch, microservices introduce network latency, distributed transaction complexity, multiple deployments, and higher hosting costs without a scaling justification.
- **Modular Monolith Advantage:** Clean NestJS domain modules with strict boundary interfaces, single ACID PostgreSQL database, single API deployment, and clear internal contracts so any module (e.g., notifications or media processing) can be extracted later if scale demands it.

---

## 2. Monorepo Workspace Layout (Planned)

```text
art-glamour/
├── Assests/                     # Original owner-supplied craft images (preserved intact)
├── apps/
│   ├── web/                     # Next.js (App Router, TypeScript, Tailwind CSS)
│   │   ├── src/app/             # Public storefront, storytelling home, customer portal, /admin portal
│   │   ├── src/components/      # Design system primitives & feature components
│   │   └── public/images/       # Optimized web copies of approved brand & product visuals
│   └── api/                     # NestJS REST API (TypeScript, Prisma ORM)
│       ├── prisma/              # schema.prisma, migrations/, seed.ts
│       └── src/modules/         # Domain modules (auth, users, products, cart, orders, etc.)
├── packages/
│   └── shared/                  # Shared TypeScript types, Zod schemas, enums, constants
├── infrastructure/
│   └── docker/                  # Dockerfiles & docker-compose configurations
├── docs/                        # Mandatory living architecture & operations docs
├── scripts/                     # Dev/DB/seed/backup utility scripts
├── .env.example                 # Documented environment variable placeholders
├── package.json                 # npm workspaces root configuration
└── README.md
```

---

## 3. High-Level Component Diagram

```text
+-------------------------------------------------------------------+
|                     Cloudflare DNS / WAF / CDN                    |
+---------------------------------+---------------------------------+
                                  | HTTPS
          +-----------------------+-----------------------+
          v                                               v
+-----------------------------+           +-----------------------------+
|   Next.js Frontend (web)    |           |  Object Storage (R2/Local)  |
| - Storytelling Landing Page |           | - Product Photos            |
| - Catalog & Customizer UI   |           | - Craft Process Videos      |
| - Cart, Checkout, Tracking  |           | - Customer Review Media     |
| - Protected Admin Portal    |           +-----------------------------+
+--------------+--------------+
               | REST JSON + HTTP-Only Session Cookies (CORS restricted)
               v
+-------------------------------------------------------------------+
|                     NestJS Modular Monolith (api)                 |
|  Auth | Users | Catalog | Media | Cart | Checkout | Orders |      |
|  DeliveryEstimates | Cancellations | Payments | Notifications |   |
|  Admin | AuditLogs                                                |
+--------------+-------------------+-------------------+------------+
               |                   |                   |
               v                   v                   v
     +------------------+  +---------------+  +---------------------+
     |  PostgreSQL 18   |  | External Auth |  | Pluggable Gateways  |
     |  (Prisma ORM)    |  | - Google OIDC |  | - Payment (Razorpay |
     |  ACID + Outbox   |  | - Firebase/   |  |   or Stripe)        |
     |                  |  |   SMS OTP     |  | - Email (Resend)    |
     +------------------+  +---------------+  +---------------------+
```

---

## 4. Key Architectural Principles

1. **Server-Side Source of Truth:** Pricing, stock availability, tax/shipping math, order status transitions, cancellation rules, and delivery estimates are validated and stored exclusively on the backend (`apps/api`).
2. **Adapter Pattern for External Services:** Payment gateways, OTP providers, email/notification services, and object storage sit behind TypeScript interfaces so credentials can be swapped or enabled incrementally without rewriting business logic.
3. **Strict Identity Separation:** Google OAuth authentication and mobile OTP verification are stored as distinct verified identity attributes (`UserIdentity` + `phoneVerifiedAt`), preventing unauthorized account takeover or unverified checkout.
4. **Immutable Operational History:** Order status transitions, delivery estimate revisions, cancellation decisions, payment webhooks, and admin actions write append-only history/audit records.
