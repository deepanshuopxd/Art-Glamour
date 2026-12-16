# Security Architecture — Art Glamour

> **Document Status:** Phase 09 — Implemented & Verified Security Architecture  
> **Last Updated:** 2026-12-16

---

## 1. Security-by-Design Layers (Implemented)

| Threat Vector | Implemented Control |
| :--- | :--- |
| **SQL Injection** | Exclusively Prisma ORM parameterized queries & static `$queryRaw` tagged health queries; zero string concatenation or `$queryRawUnsafe`. |
| **Cross-Site Scripting (XSS)** | React DOM auto-escaping, media URL scheme validation (`/images/...` or `https://` only via `admin.dto.ts`), Next.js security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`), and NestJS Helmet headers. |
| **CSRF & Cross-Origin Mutation Abuse** | `SameSite=Lax` HTTP-only cookies (`ag_session`, `ag_admin_session`) paired with global `CsrfOriginGuard` validating `Origin` / `Referer` against `CORS_ORIGIN` (`403 CSRF_ORIGIN_REJECTED`) and narrow CORS allowlisting. |
| **Broken Access Control & IDOR** | Isolated `SessionGuard` (customer), `AdminGuard` (2-Gmail allowlist via `ADMIN_ALLOWED_EMAILS` + `ADMIN`/`SUPER_ADMIN` role), and mandatory `{ OR: [{ userId }, { customerEmail }] }` scoping on all `/api/v1/orders/*` endpoints. |
| **Authentication Integrity** | Google-only OAuth ID token validation (`GoogleTokenVerifierService` via `google-auth-library`) checking signature, `iss`, `aud` (`GOOGLE_CLIENT_ID`), `exp`, and `email_verified`. Phone OTP endpoints removed cleanly (`404`). |
| **Supabase Data Plane Protection** | PostgreSQL Row Level Security (`ENABLE ROW LEVEL SECURITY`) active on all `public` tables via `0002_supabase_rls_lockdown` blocking direct PostgREST table access (`200 []`). |
| **Session Theft** | Opaque random tokens stored hashed (`SHA-256`) in PostgreSQL `Session`; `HttpOnly`, `Secure` (production), `SameSite=Lax`, distinct TTLs (`168h` customer, `12h` admin), and explicit server-side revocation on logout. |
| **Unauthorized / Traversal File Uploads** | `adminSignedUploadSchema` blocks `/`, `\`, `..`, NUL bytes, and extension/MIME mismatches across `image/png`, `image/jpeg`, `image/webp`, `video/mp4`, `video/webm`; `AdminService.createSignedMediaUploadUrl` strips path segments via `path.basename`, applies a `randomUUID()` prefix, and enforces canonical extensions for `art-glamour-media` uploads. |
| **Oversized Payload / Collection DoS** | Express `100kb` request body cap triggers clean `413 PAYLOAD_TOO_LARGE` (`INVALID_JSON` on malformed JSON `400`) inside `HttpExceptionFilter` before Zod schema collection parsing, alongside bounded `.max()` array/string limits and `@nestjs/throttler` IP rate limiting (`120 req/min` global, tighter limits on login endpoints). |
| **Sensitive Data Exposure** | Strict Prisma `select` projections omit `internalAdminNotes` from customer `/orders/my` responses; `HttpExceptionFilter` strips stack traces & DB credentials on unhandled exceptions; Next.js static client chunks scanned cleanly (`0` secret leaks). |

---

## 2. Admin Security Posture

- Private `/admin/login` and `/admin` routes have **zero navigation links** from customer-facing pages (`/`, `/shop`, `/products/*`, `/login`, `/account`).
- Admin authentication is restricted to **at most 2 specific Gmail addresses** in `ADMIN_ALLOWED_EMAILS` (enforced by `envSchema` at boot, `AuthService.loginAdminWithGoogle` on sign-in, and `AdminGuard` on every `/api/v1/admin/*` request).
- Customers cannot cancel orders directly (`DELETE /orders/:id` -> `404`); customer cancellation submissions remain `PENDING` until an authorized admin records an `APPROVED` or `REJECTED` decision.
- Every admin action (product create/price update/archive, manual order create/update, ETA change, cancellation decision, showcase story/video CRUD, inquiry status transition) writes an immutable `AuditLog` record with actor ID, role, IP address, user-agent, and metadata diff.
