# Security Verification Checklist — Art Glamour

> **Document Status:** Phase 09 Security Verification & Hardening Complete  
> **Last Updated:** 2026-12-16

---

## Mandatory Security Gates

- [x] Zero hardcoded secrets, tokens, or passwords in codebase (scanned 37 built JS chunks totaling `1329.7 KB` via `npm run qa:e2e`: `0` secret markers or runtime credentials exposed; `.env.example` contains placeholders only; production `SESSION_SECRET` enforced in `env.schema.ts`)
- [x] `.env` and `apps/web/.env.local` ignored in `.gitignore` and kept private (note: `.git` repository not yet initialized in workspace)
- [x] Google ID token signature, `iss`, `aud` (`GOOGLE_CLIENT_ID`), `exp`, and `email_verified` verified server-side via `google-auth-library` (`GoogleTokenVerifierService`)
- [x] Phone OTP system completely removed (`OtpChallenge` dropped, `/api/v1/auth/otp/*` -> `404`, `/verify-phone` -> `404`)
- [x] Admin authentication strictly isolated on `/admin/login` with zero links on customer pages (`CUSTOMER_PAGES_HIDE_ADMIN_LINK` verified live on `/` in headless Chrome), restricted exclusively to up to **2 authorized Gmail accounts** in `ADMIN_ALLOWED_EMAILS`, verified at both `/api/v1/auth/admin/google` and `AdminGuard`
- [x] Non-allowlisted Google accounts and customer session cookies receive `403 ADMIN_ACCESS_DENIED` on all `/api/v1/admin/*` endpoints (verified in `auth.security.test.ts`)
- [x] Row Level Security (`ENABLE ROW LEVEL SECURITY`) active on all public Supabase tables (`0002_supabase_rls_lockdown`), returning empty `200 []` on direct PostgREST queries
- [x] Customers cannot cancel orders directly (`Order.status` protected; `DELETE /api/v1/orders/:id` -> `404`; `POST /api/v1/orders/:id/cancellation-request` submits `PENDING` request only; owner decision approves/rejects)
- [x] Customer A receives `404` when attempting IDOR cancellation against Customer B's order, and `internalAdminNotes` is stripped from customer `/orders/my` responses (`auth.security.test.ts`)
- [x] Admin media signed-upload enforces allowed MIME types (`image/png`, `image/jpeg`, `image/webp`, `video/mp4`, `video/webm`), rejects path traversal (`..`, `/`, `\`) and mismatched/script extensions (`.svg`, `.html`), and generates canonical UUID-prefixed object keys (`admin.dto.ts`, `admin.service.ts`)
- [x] Product & showcase image/video URLs reject `javascript:` and insecure `http://` schemes (`mediaUrlValidator` accepts `/images/*` or `https://*` only)
- [x] Next.js storefront & admin routes emit `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, and `X-DNS-Prefetch-Control: off` (`apps/web/next.config.ts`)
- [x] Helmet security headers, narrow CORS origin, global `CsrfOriginGuard` (`403 CSRF_ORIGIN_REJECTED`), Express `100kb` payload cap mapped cleanly to `413 PAYLOAD_TOO_LARGE`, and `@nestjs/throttler` rate limiting active in API
- [x] `npm audit` reviewed (`0` critical; `6` high & `4` moderate upstream transitive advisories evaluated: dev-only `@nestjs/cli` -> `glob`/`minimatch`, build-time `next` -> `postcss`, `prisma` -> `@prisma/config`/`deepmerge-ts`/`effect`, and `zod <4.6.6` oversized-collection advisory mitigated via Express `100kb` HTTP payload limit verified returning `413` before Zod parsing; major-breaking framework jumps intentionally deferred without forced lockfile breakage)
