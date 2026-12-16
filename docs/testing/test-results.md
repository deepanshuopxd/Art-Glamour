# Test Results Log — Art Glamour

> **Last Updated:** 2026-12-16  
> **Current State:** Phase 09 Completed (Security Hardening, Dependency Audit Review, Headless Chrome 4-Viewport E2E/A11y/Header Verification & Full Monorepo Test Suite Passed)

## Phase 09 Verification Run (2026-12-16, Executed After Final Code Edit)

| Check | Command | Outcome | Observed Scope & Output |
| :--- | :--- | :--- | :--- |
| Backend Build | `npm run build:api` | **Passed (0)** | Compiled cleanly after `http-exception.filter.ts`, `admin.dto.ts`, and `admin.service.ts` updates. |
| Frontend Clean Build | `Remove-Item -Path apps\web\.next -Recurse -Force -ErrorAction SilentlyContinue; npm run build:web` | **Passed (0)** | Next.js `15.5.29` built all 13 routes cleanly (`103 kB` shared first-load JS, max `183 kB` on `/`) with `next.config.ts` security headers and `/account`/`/admin`/`FormControls` accessibility fixes. |
| Frontend ESLint | `npm run lint:web` | **Passed (0)** | `✔ No ESLint warnings or errors`. |
| Monorepo Typecheck | `npm run typecheck` | **Passed (0)** | `@art-glamour/shared`, `@art-glamour/web`, and `@art-glamour/api` (`tsc --noEmit`). |
| Shared Package Tests | `npm test` (`test:shared`) | **Passed (4/4)** | 4 passed, 0 failed, 0 skipped. |
| Web Unit Tests | `npm test` (`test:web`) | **Passed (4/4)** | 4 passed, 0 failed, 0 skipped. |
| API Security & Integration Tests | `npm test` (`test:api`) | **Passed (12/12)** | 12 passed, 0 failed, 0 skipped (`apps/api/test/api.test.ts` & `auth.security.test.ts` using HTTP `supertest` + in-memory Prisma/Google verifier stubs; includes new Phase 09 test covering upload path-traversal/MIME validation, `javascript:` scheme blocking, customer IDOR/internal-note redaction, unregistered Gmail rejection, and HTTP `413 PAYLOAD_TOO_LARGE`). |
| Live HTTP, Bundle & Headless Chrome E2E | `npm run qa:e2e` | **Passed (0)** | Scanned `37` JS chunks (`1329.7 KB`, `0` secret leaks); verified HTTP `200` + all 6 web security headers across 10 routes (`9ms–255ms`), `/verify-phone` (`404`), `/api/v1/auth/otp/request` (`404`), `/api/v1/admin/overview` (`401`), `/api/v1/orders/my` (`401`); headless Chrome CDP verified zero horizontal overflow, loaded `<img>` + `alt`, landmarks (`<h1>`/`<main>`), accessible form labels, and zero JS exceptions across `1440x900`, `1280x800`, `768x1024`, and `375x812` viewports, plus interactive Light/Dark theme toggle & 375px mobile drawer. |
| Dependency Security Audit | `npm audit --omit=dev` & `npm audit` | **Reviewed** | `0` critical; `6` high & `4` moderate upstream transitive advisories (`prisma` -> `@prisma/config`, build-time `next` -> `postcss`, dev-only `@nestjs/cli` -> `glob`/`minimatch`, `zod <4.6.6` oversized-collection advisory mitigated via Express `100kb` HTTP payload limit verified returning `413` before Zod validation). |
| Docker Runtime Execution | `docker compose up --build` | **Blocked Locally** | Docker Desktop is not installed on this Windows host (`docker` CLI unavailable). |
| Interactive Live Google Consent Popup | Manual browser sign-in | **Requires Interactive Browser** | Server verification & `GOOGLE_CLIENT_ID` audience match verified in unit/API integration tests; interactive Google consent popup click requires a live user Google session. |

---

## Previous Verification Log (Phase 08 — 2026-12-16)

| Check | Command | Outcome | Notes / Scope |
| :--- | :--- | :--- | :--- |
| Monorepo Typecheck | `npm run typecheck` | **Passed (0)** | `@art-glamour/shared`, `@art-glamour/web`, and `@art-glamour/api` (`tsc --noEmit`). |
| Frontend ESLint | `npm run lint:web` | **Passed (0)** | Next.js ESLint completed with zero warnings or errors. |
| Backend Build | `npm run build:api` | **Passed (0)** | Compiled `apps/api/dist/src/main.js` cleanly via `nest build`. |
| Frontend Clean Build | `Remove-Item -Path apps\web\.next -Recurse -Force -ErrorAction SilentlyContinue; npm run build:web` | **Passed (0)** | Next.js `15.5.29` built all 13 App Router routes cleanly. |
| Shared Package Tests | `npm test` (`test:shared`) | **Passed (4/4)** | 4 passed, 0 failed, 0 skipped. |
| Web Unit Tests | `npm test` (`test:web`) | **Passed (4/4)** | 4 passed, 0 failed, 0 skipped. |
| API Integration Tests | `npm test` (`test:api`) | **Passed (11/11)** | 11 passed, 0 failed, 0 skipped (`apps/api/test/api.test.ts` using HTTP supertest + in-memory Prisma/Google token verifier stubs). |
| YAML Syntax Check | `python -c "import yaml ..."` | **Passed (0)** | Validated `.github/workflows/ci.yml`, `docker-compose.yml`, and `docker-compose.dev.yml`. |
| Docker Runtime Build / Up | `docker compose up --build` | **Blocked Locally** | `docker` CLI is not installed on this Windows host; runtime container validation deferred to CI (`docker-build`) or host after Docker Desktop installation. |

---

## Previous Verification Log (Phase 05 — 2026-12-15)

---

## Latest Verification Results (Executed After Phase 05 Completion)

| Check / Command | Outcome | Observed Result |
| :--- | :--- | :--- |
| `npm run lint:web` (`next lint`) | **Passed** | `✔ No ESLint warnings or errors` |
| `npm run typecheck` (`shared` + `web` + `api`) | **Passed (0 errors)** | `tsc --noEmit` succeeded cleanly across all three workspaces |
| `npm run build:api` (`nest build`) | **Passed** | Compiled updated NestJS backend cleanly to `apps/api/dist/src/main.js` |
| `npm run build:web` (`next build`) | **Passed** | Next.js 15.5.29 (`optimizePackageImports`) cleanly built all `13` App Router routes (`/`, `/shop`, `/products/[slug]`, `/custom-orders`, `/about`, `/policies`, `/wishlist`, `/design-system`, `/login`, `/account`, `/admin/login`, `/admin`) |
| `npm run test:shared` | **Passed (4/4)** | INR formatting, WhatsApp pre-filled enquiry URL (`https://wa.me/917060821370`), Haldwani address constant, and domain enums verified |
| `npm run test:web` | **Passed (4/4)** | Catalog search, category, INR price sorting, availability, price ceiling, and pagination verified |
| `npm run test:api` | **Passed (11/11)** | Supertest & unit suite (`api.test.ts` 5/5 + `auth.security.test.ts` 6/6 with in-memory `PrismaService` & Google verifier stubs plus real `GoogleTokenVerifierService`/`validateApiEnv` checks) verified `/health`, `/auth/session`, `/categories`, `/products`, Google-only auth, two-Gmail Admin allowlist (`403`/`200`), Admin product CRUD + gallery, registered-Gmail order creation enforcement (`400 CUSTOMER_ACCOUNT_NOT_FOUND`), `DELIVERED -> READY_FOR_DISPATCH`, `[ETA: ...]` history + `etaReason` audit trail, Showcase Videos & Customer Stories CRUD + `/testimonials` public visibility, Customers directory, Custom Enquiries status transitions (`NEW -> QUOTED`), Audit Logs RBAC (`403` customer / `200` admin), and `CsrfOriginGuard` |
| Live Phase 05 Next.js + API + Supabase Probe (`API:4022`, `Web:3028`) | **Passed** | `GET /api/v1/health/supabase => 200` (`database.connected=true`, `publicTableCount=16`, `bucketReady=true`), `GET /api/v1/testimonials => 200`, `GET /admin/customers`, `/admin/audit-logs`, `/admin/inquiries` unauth `=> 401`, `next start` `/`, `/account`, `/admin` `=> 200` |

---

## Remaining Owner Configurations / Manual Verification Items

| Item | Status | Notes |
| :--- | :--- | :--- |
| **Owner `ADMIN_ALLOWED_EMAILS` in [`.env`](../../.env)** | **Configured** | `.env` passes `ADMIN_ALLOWED_EMAILS` validation (owner signed into `/admin`) |
| **Browser UI Checks for New Changes** | **Ready for owner review** | Restart `npm run dev` to test Active/Completed/Cancelled order tabs, Delivered rewind warning dialog, Catalog vs Manual Entry order form, `/` number-only view, and login-gated WhatsApp queries in Chrome |
