# Environment Configuration — Art Glamour

> **Last Updated:** 2026-12-16  
> **Validated By:** [`apps/api/src/config/env.schema.ts`](../../apps/api/src/config/env.schema.ts) and [`.env.example`](../../.env.example)

---

## 1. Security Rules

- All secret keys, database credentials, and cookie signing secrets live strictly in `.env` (or deployment secret stores) and **must never** be committed to Git.
- `.gitignore` excludes `.env`, `.env.local`, and `.env.*.local`, while keeping `.env.example` committed with safe placeholder values only.
- `.dockerignore` excludes `.env` and `.env.*` (except `!.env.example`) so secrets are never baked into Docker image layers; compose passes runtime configuration through `env_file`.
- Client bundles only receive explicitly prefixed `NEXT_PUBLIC_*` variables. Private server secrets (`SUPABASE_SECRET_KEY`, `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_SESSION_SECRET`, `ADMIN_ALLOWED_EMAILS`) never cross to browser code.

---

## 2. Application & URL Variables

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | Shared | `development`, `test`, or `production`. |
| `PORT` | Backend | NestJS API HTTP port (default `4000`). |
| `CURRENCY_CODE` | Shared | Display/order currency code (restricted to `INR`). |
| `APP_URL` | Server | Public URL of the Next.js storefront/admin app (e.g. `http://localhost:3000`). |
| `API_URL` | Web Server | Internal origin used by Next.js SSR fetches and `/api/v1/:path*` rewrites (defaults locally to `http://127.0.0.1:4000`, overridden in Docker Compose to `http://api:4000`). |
| `NEXT_PUBLIC_API_URL` | Web Client | Public browser API base URL (`http://localhost:4000/api/v1` locally). |
| `CORS_ORIGIN` | Backend | Allowed frontend origin(s), comma-separated (defaults to `http://localhost:3000`). |
| `NEXT_OUTPUT` | Web Build | Optional flag (`standalone`) enabled automatically inside [`web.Dockerfile`](../../infrastructure/docker/web.Dockerfile). |

---

## 3. Supabase & Database Variables

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Backend | Hosted Supabase project URL. |
| `SUPABASE_PUBLISHABLE_KEY` | Backend | Supabase publishable client key. |
| `SUPABASE_SECRET_KEY` | Backend | Server-only Supabase elevated key used for storage uploads (`art-glamour-media`). Never expose in browser bundles. |
| `NEXT_PUBLIC_SUPABASE_URL` | Web Client | Public Supabase URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Web Client | Public Supabase publishable key. |
| `DATABASE_URL` | Backend / Prisma | PostgreSQL runtime connection string (Supabase transaction/session pooler or local Postgres). |
| `DIRECT_URL` | Prisma Migrations | Direct PostgreSQL connection string for Prisma schema operations (`prisma migrate`). |
| `LOCAL_PG_USER`, `LOCAL_PG_PASSWORD`, `LOCAL_PG_DB` | Docker `--profile local-db` | Optional credentials for the isolated `postgres:18-alpine` Compose service. |
| `LOCAL_CONTAINER_DATABASE_URL`, `LOCAL_CONTAINER_DIRECT_URL` | Docker Dev | Optional internal `postgres:5432` URL overrides used by `docker-compose.dev.yml`. |

---

## 4. Google OAuth & Session Variables

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `SESSION_COOKIE_NAME` | Backend | Customer session cookie name (default `ag_session`). |
| `SESSION_SECRET` | Backend | Customer HMAC/session secret (minimum 16 characters; use 32+ random characters in production). |
| `ADMIN_SESSION_COOKIE_NAME` | Backend | Isolated owner/admin session cookie name (default `ag_admin_session`). |
| `ADMIN_SESSION_SECRET` | Backend | Separate HMAC/session secret for admin authentication (minimum 16 characters). |
| `GOOGLE_CLIENT_ID` | Backend | Google Web OAuth Client ID verified as token `audience` via `google-auth-library`. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Web Client | Same Google Web OAuth Client ID for browser Google Identity Services sign-in. |
| `ADMIN_ALLOWED_EMAILS` | Backend | Comma-separated allowlist of **up to 2** authorized owner `@gmail.com` addresses permitted into `/admin`. |

---

## 5. Media Storage Variables

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `STORAGE_PROVIDER` | Backend | `local`, `supabase`, or `r2` (runtime storage service integrates `supabase` with `local` fallback when unconfigured). |
| `STORAGE_BUCKET` | Backend | Target storage bucket name (default `art-glamour-media`). |
| `MAX_UPLOAD_MB` | Backend | Maximum uploaded file size in MB (`1`–`25`, default `5`). |
