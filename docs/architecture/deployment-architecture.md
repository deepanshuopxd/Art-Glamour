# Deployment Architecture — Art Glamour

> **Last Updated:** 2026-12-16  
> **Phase Status:** Phase 08 Infrastructure & CI Prepared (Container & CI definitions complete; public deployment withheld until Phase 10 owner approval)

---

## 1. Runtime Topology

Art Glamour runs as two containerized or PaaS-hosted TypeScript services connected to Supabase managed PostgreSQL and Storage:

```text
Customer / Owner Browser
        |
        | HTTPS
        v
 [ Web Container / Next.js 15 Standalone (:3000) ]
        |
        | SSR / Rewrite (/api/v1/:path* -> API_URL=http://api:4000)
        v
 [ API Container / NestJS 11 Modular Monolith (:4000) ]
        |                                 |
        | Prisma ORM (PostgreSQL)         | Supabase Storage API
        v                                 v
 [ Hosted Supabase PostgreSQL ]   [ art-glamour-media Bucket ]
```

---

## 2. Infrastructure Artifacts Implemented (Phase 08)

- **Multi-stage Dockerfiles (`infrastructure/docker/`):**
  - `api.Dockerfile`: Node 22 Alpine multi-stage build running as non-root user `nestapi`, pruning devDependencies cleanly while preserving Prisma Client artifacts and probing `GET /api/v1/health`.
  - `web.Dockerfile`: Node 22 Alpine standalone Next.js 15 build running as non-root user `nextjs`, baking only `NEXT_PUBLIC_*` args cleanly and probing `GET /`.
- **Docker Compose (`docker-compose.yml` & `docker-compose.dev.yml`):**
  - Default `docker compose up --build` connects `web` + `api` containers to hosted Supabase using `.env`.
  - Optional `--profile local-db` enables a local `postgres:18-alpine` container (`art_glamour_pgdata` volume) for isolated offline testing.
  - Persistent named volume `art_glamour_uploads` backs local fallback uploads on the API container.
- **GitHub Actions CI (`.github/workflows/ci.yml`):**
  - `verify` job validates `prisma generate`, monorepo `typecheck`, `lint:web`, `build:api`, `build:web`, and `npm test` on Node 22.
  - `docker-build` job verifies Linux Buildx compilation of both Dockerfiles (`push: false`).

---

## 3. Hosting Options (No Paid Deployment Until Approved)

| Tier | Architecture | Monthly Cost | Tradeoffs |
| :--- | :--- | :--- | :--- |
| **Option A (Free/Hobby PaaS Split)** | Cloudflare DNS/SSL + Vercel/Pages (`apps/web`) + Render/Railway (`apps/api`) + Supabase Free (`art_glamour` Postgres & Storage) | \$0/mo starter (free-tier cold starts / sleep on some API tiers) | Minimal ops; may incur cold starts on free API tiers or require CORS/cookie domain alignment across origins. |
| **Option B (Recommended Production Docker VPS)** | Cloudflare DNS/SSL -> Single VPS running `docker-compose.yml` (`web` + `api`) -> Supabase Free/Pro | ~\$5–\$7/mo for VPS | Always-on API, zero cold starts, single origin proxy (`Caddy`/`Nginx`), reproducible container deploys. |

*Per owner governance rules, zero paid infrastructure or public deployments will be provisioned without explicit owner approval in Phase 10.*
