# Art Glamour — Handmade Resin Art Showcase & WhatsApp Studio Platform

> **Current Milestone:** Phase 08 Complete (Docker Containers, Compose Profiles & GitHub Actions CI Prepared; Local Docker Engine Not Installed)  
> **Brand Identity:** Ivory Resin, Vermilion Flame, Terracotta Ember, Warm Gold & Studio Charcoal  
> **Business Model:** Showcase & Admin-Controlled INR Pricing (`₹`) -> WhatsApp Inquiry (`7060821370`) -> Manual Owner Order Entry -> Google-Only Customer Tracking & Approval-Gated Cancellations  
> **Studio Address:** Surya Complex, Kaladhungi Road, Durga Colony, Azad Nagar, Heera Naagar, Haldwani, Uttarakhand 263139

---

## Architecture Overview

Art Glamour is built as an NPM Workspaces TypeScript monorepo containing a modular monolith backend and an App Router frontend:

- `apps/web/` — **Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons**: Animated scrollytelling showcase landing page, `/shop` catalog, `/product/[slug]` detail view, Google-only `/login` & `/account` (Active / Completed / Cancellation request workflow + order timeline & ETA history), `/custom-orders` studio workflow, and private two-Gmail `/admin` portal.
- `apps/api/` — **NestJS 11, TypeScript, Prisma ORM, Supabase PostgreSQL & Storage**: Modular monolith API (`/api/v1/*`) enforcing Google ID token verification, dual isolated HMAC HTTP-only cookies (`ag_session`, `ag_admin_session`), `@AllowAdminOnly` 2-Gmail RBAC, catalog & showcase CMS CRUD, manual order lifecycle management, ETA history, and audit logging.
- `packages/shared/` — Shared `INR ₹` currency helpers and brand formatting utilities.
- `infrastructure/docker/` — Multi-stage non-root production Dockerfiles (`api.Dockerfile`, `web.Dockerfile`) plus root [`docker-compose.yml`](./docker-compose.yml) and [`docker-compose.dev.yml`](./docker-compose.dev.yml).
- `.github/workflows/ci.yml` — Automated GitHub Actions workflow (`verify` + `docker-build`).
- `docs/` — Living architecture, database schema, security architecture, test results, changelog, and project roadmap.
- `.env.example` — Documented environment variable placeholders (zero secrets committed).

---

## Quick Local Commands

### Native Local Development (Windows / Host Node 22+)

```powershell
# 1. Install dependencies & generate Prisma Client
npm install
npx prisma generate --schema=apps/api/prisma/schema.prisma

# 2. Configure environment variables (copy template & add real values locally)
Copy-Item .env.example .env

# 3. Verify database & Supabase storage connectivity
npm run verify:supabase

# 4. Run full stack (Next.js on :3000 + NestJS on :4000)
npm run dev

# 5. Typecheck, lint, clean build & tests
npm run typecheck
npm run lint:web
npm run build:api
Remove-Item -Path apps\web\.next -Recurse -Force -ErrorAction SilentlyContinue; npm run build:web
npm test
```

### Containerized Stack (Requires Docker Desktop / Engine)

```powershell
# Production-oriented containers backed by hosted Supabase (.env)
docker compose up --build

# Or with an isolated local PostgreSQL 18 container
docker compose --profile local-db up --build

# Containerized hot-reload dev mode
docker compose -f docker-compose.yml -f docker-compose.dev.yml --profile local-db up
```

---

## Documentation Index

- **Roadmap & Progress:** [`docs/progress/project-roadmap.md`](./docs/progress/project-roadmap.md) & [`docs/progress/phase-status.md`](./docs/progress/phase-status.md)
- **Architecture & Decisions:** [`docs/architecture/deployment-architecture.md`](./docs/architecture/deployment-architecture.md) & [`docs/infrastructure/kafka-decision.md`](./docs/infrastructure/kafka-decision.md)
- **Docker & Environment:** [`docs/infrastructure/docker-setup.md`](./docs/infrastructure/docker-setup.md) & [`docs/infrastructure/environment-configuration.md`](./docs/infrastructure/environment-configuration.md)
- **Verification Results:** [`docs/testing/test-results.md`](./docs/testing/test-results.md)
