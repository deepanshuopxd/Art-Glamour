# Docker & Local Runtime Setup — Art Glamour

> **Last Updated:** 2026-12-16  
> **Phase Status:** Phase 08 Infrastructure & CI Complete (Verified statically & in CI definition; local `docker compose` execution blocked because Docker Desktop is not installed on the current Windows host)

---

## 1. Host Environment Audit

Verified toolchain on the workspace host:
- **Node.js:** `v22.17.1`
- **npm:** `11.5.2` (workspaces monorepo)
- **Git:** `2.47.1.windows.1`
- **PostgreSQL Client / Local Server:** `18.4`
- **Python:** `3.13.1`
- **Docker / Docker Compose:** **Not installed** on the current Windows host (`docker` CLI missing). Container runtime execution (`docker compose up`) could not be run locally during Phase 08 and should be tested after installing Docker Desktop (or verified via `.github/workflows/ci.yml` `docker-build` on Linux runners).
- **Windows / OneDrive Advisory:** Because this project directory currently sits inside OneDrive (`Desktop\New folder`), OneDrive background syncing can lock `.next` or `node_modules` during rebuilds. Keep `apps/web/.next` cleanly outside OneDrive or delete `.next` before fresh production builds (`Remove-Item -Path apps\web\.next -Recurse -Force -ErrorAction SilentlyContinue; npm run build:web`).

---

## 2. Implemented Container Artifacts

| File | Purpose |
| :--- | :--- |
| [`.dockerignore`](../../.dockerignore) | Excludes `node_modules`, `.next`, `dist`, `dist-test`, `.git`, `.env`, `.env.*` (except `.env.example`), raw `Assests/`, `docs/`, local uploads, and `supabase/.temp` from Docker build contexts. |
| [`infrastructure/docker/api.Dockerfile`](../../infrastructure/docker/api.Dockerfile) | Multi-stage `node:22-alpine` build for `@art-glamour/api` (`deps` -> `builder` -> non-root `runner` user `nestapi:nodejs`). |
| [`infrastructure/docker/web.Dockerfile`](../../infrastructure/docker/web.Dockerfile) | Multi-stage `node:22-alpine` build for `@art-glamour/web` (`deps` -> `builder` with `NEXT_OUTPUT=standalone` -> non-root `runner` user `nextjs:nodejs`). |
| [`docker-compose.yml`](../../docker-compose.yml) | Production-oriented compose stack (`api` + `web` + optional `--profile local-db` PostgreSQL 18 container) over `art_glamour_net`. |
| [`docker-compose.dev.yml`](../../docker-compose.dev.yml) | Optional hot-reload development override targeting `deps` with bind mounts for `apps/api/src`, `apps/api/prisma`, `apps/web/src`, and `packages/shared/src`. |
| [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | GitHub Actions workflow (`verify` job for typecheck/lint/build/tests, followed by `docker-build` Buildx validation of both Dockerfiles). |

---

## 3. Multi-Stage Image Details

### API Image (`infrastructure/docker/api.Dockerfile`)
1. **`deps` stage:** Installs `openssl`, copies monorepo manifests (`package.json`, `package-lock.json`, `tsconfig.base.json`, workspace manifests), runs `npm ci`, copies `packages/shared` and `apps/api`, and generates the Prisma Client deterministically using the locked `prisma` CLI version.
2. **`builder` stage:** Compiles NestJS (`npm run build --workspace=@art-glamour/api`) and prunes development packages (`npm prune --omit=dev`).
3. **`runner` stage:** Runs as unprivileged user `nestapi:nodejs` (UID/GID `1001`) with `openssl` and `curl`, copying compiled `apps/api/dist`, `apps/api/prisma`, `packages/shared`, pruned `node_modules`, and generated `.prisma` / `@prisma/client` artifacts from `deps`. Exposes port `4000`, defines `HEALTHCHECK` against `http://127.0.0.1:4000/api/v1/health`, and launches `node apps/api/dist/src/main.js`.

### Web Image (`infrastructure/docker/web.Dockerfile`)
1. **`deps` stage:** Installs `libc6-compat`, runs `npm ci`, and copies `packages/shared` and `apps/web`.
2. **`builder` stage:** Accepts build-time public variables (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `API_URL`), sets `NEXT_OUTPUT=standalone` (consumed conditionally by `apps/web/next.config.ts`), and builds `@art-glamour/web`.
3. **`runner` stage:** Runs as unprivileged user `nextjs:nodejs` (UID/GID `1001`) with `curl`, copying `.next/standalone`, `.next/static`, and `apps/web/public`. Exposes port `3000`, defines `HEALTHCHECK` against `http://127.0.0.1:3000/`, and launches `node apps/web/server.js`.

---

## 4. Running Locally Without Docker (Current Default Path)

1. Copy `.env.example` to `.env` and set your Supabase, PostgreSQL, Google OAuth, and `ADMIN_ALLOWED_EMAILS` values.
2. Generate Prisma Client and verify database connection:
   ```powershell
   npm install
   npx prisma generate --schema=apps/api/prisma/schema.prisma
   npm run verify:supabase
   ```
3. Run development servers:
   ```powershell
   npm run dev
   ```
   Or build and run production builds locally (outside OneDrive sync contention):
   ```powershell
   npm run build:api
   Remove-Item -Path apps\web\.next -Recurse -Force -ErrorAction SilentlyContinue; npm run build:web
   ```

---

## 5. Running With Docker (Once Docker Desktop Is Installed)

**Hosted Supabase + Containerized Web & API:**
```powershell
docker compose up --build
```

**Isolated Local PostgreSQL 18 + Containerized Web & API:**
```powershell
docker compose --profile local-db up --build
```
*(Expose local Postgres on `127.0.0.1:5433` via volume `art_glamour_pgdata`; local file uploads fallback uses persistent volume `art_glamour_uploads`.)*

**Containerized Hot-Reload Dev Override:**
```powershell
docker compose -f docker-compose.yml -f docker-compose.dev.yml --profile local-db up
```
