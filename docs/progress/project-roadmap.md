# Project Roadmap — Art Glamour

> **Last Updated:** 2026-12-16  
> **Current Phase:** Phase 09 (Quality Assurance and Security) Completed -> Ready for Phase 10 (Deployment Preparation)

---

## Phased Delivery Plan

| Phase | Title | Key Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Phase 00** | Discovery & Planning | Environment audit, asset classification (`Assests/`), architecture, DB schema plan, design tokens, cost & auth analysis, docs structure | **Completed** |
| **Phase 01** | Autonomous UI/UX and Design System | Orange-white-cream resin tokens, self-hosted typography, circular logo seal, reusable UI primitive kit, pre-login storytelling landing preview, 6 interactive screen blueprints | **Completed** |
| **Phase 02** | Frontend Foundation | Multi-route Next.js storefront (`/`, `/shop`, `/products/[slug]`, `/custom-orders`, `/about`, `/policies`, `/wishlist`), responsive header/drawer, catalog search/filter/sort/pagination, dynamic Zod PDP customization forms, loading/empty/error boundaries, plus Light/Dark resin theme & interactive 4-step story | **Completed** |
| **Phase 03** | Backend & Database | NestJS API (`apps/api`), normalized Prisma schema (`schema.prisma`) for Supabase PostgreSQL, SQL migrations (`0001_init`–`0003_whatsapp_showcase_pivot`), idempotent `seed.ts`, `art-glamour-media` Storage integration, `Health`/`Categories`/`Products`/`Testimonials`/`Inquiries` modules, Zod validation, sanitized errors, Helmet/CORS/Throttler, Supertest + live Supabase verification | **Completed (Live on `art_glamour`)** |
| **Phase 04** | Authentication & Authorization | Google-only OIDC (`ag_session` customer & private `ag_admin_session` 2-Gmail owner allowlist), Phone OTP removed, `/login`, `/admin/login`, HTTP-only revocable sessions, CSRF origin & RBAC guards, login-gated WhatsApp query enforcement | **Completed** |
| **Phase 05** | Showcase Media, Order Lifecycle & Complete Admin Portal | WhatsApp-first product pricing & ordering model (`CatalogCacheService`, Turbopack speedup), Customer `My Orders` (Active / Completed Delivered-only / Cancelled + 6-step visual tracking timeline & `[ETA: ...]` history), Request-only cancellations + Owner approvals, Studio Craft Videos & Customer Satisfaction Stories uploaded to `art-glamour-media`, registered-Gmail order validation, `Customers`, `Showcase & Videos`, `Custom Enquiries`, and `Audit History` Admin tabs *(replaces/absorbs original Phases 05–07 after business model pivot)* | **Completed** |
| **Phase 06** | Order Tracking, Delivery & Cancellation *(Absorbed into Phase 05)* | Delivered via 6-step timeline UI, owner ETA change reason tracking, Active/Completed/Cancelled splits, `Delivered` rewind warning modal, and request-only cancellation workflow | **Completed** |
| **Phase 07** | Admin Dashboard *(Absorbed into Phase 05)* | Delivered via `/admin` 7-tab workspace (`Products & Prices`, `Orders`, `Cancellation Requests`, `Customers`, `Showcase & Videos`, `Custom Enquiries`, `Audit History`) | **Completed** |
| **Phase 08** | Infrastructure & CI | Dockerfiles, `.dockerignore`, `docker-compose.yml`, `docker-compose.dev.yml`, `.github/workflows/ci.yml`, Kafka/Redis ADR | **Completed** (Local Docker CLI missing) |
| **Phase 09** | Quality Assurance & Security | Security headers, upload traversal/MIME hardening, A11y fixes, `1280px` overflow fix, `413` filter mapping, `npm audit` review, `npm run qa:e2e` headless Chrome 4-viewport verification & 20 unit/API tests | **Completed** |
| **Phase 10** | Deployment Preparation | Production `.env` checklist, backup & restore playbook, HTTPS/domain setup guide, rollback playbook | **Next** |
