# Test Strategy — Art Glamour

> **Document Status:** Phase 09 — Active Verification Pyramid  
> **Last Updated:** 2026-12-16

---

## 1. Implemented Testing Layers

1. **Shared Domain & Utility Unit Tests (`packages/shared`):**
   - Executed via `npm run test:shared` (`node --experimental-strip-types --test src/__tests__/*.test.ts`).
   - Validates INR `₹` formatting (`formatInrFromPaise`), non-finite guards, studio WhatsApp URL builder (`wa.me/917060821370`), studio address constants, and order/cancellation status constants.
2. **Frontend Catalog & Query Logic Tests (`apps/web`):**
   - Executed via `npm run test:web` (`node --experimental-strip-types --test src/lib/*.test.ts`).
   - Validates client-side catalog filtering, search matching, INR sorting, availability filtering, pagination bounds, and empty-category states.
3. **API Integration & Security Tests (`apps/api`):**
   - Executed via `npm run test:api` (`tsc -p tsconfig.test.json && node --test dist-test/test/*.test.js`).
   - Uses `@nestjs/testing`, `configureApp`, and `supertest` against an in-memory Prisma stub and `GoogleTokenVerifierService` stub to test:
     - Public health, categories, products, testimonials, and custom inquiry DTO validation.
     - Google-only authentication (`ag_session` / `ag_admin_session`), removed OTP routes (`404`), 2-Gmail `ADMIN_ALLOWED_EMAILS` allowlist enforcement, CSRF origin rejection (`403`), session revocation, RBAC, IDOR isolation, internal note redaction, request-only cancellation workflow, ETA history & audit logging, signed-upload path traversal/MIME checks, scheme rejection, and HTTP `413` oversized payload handling.
4. **Live End-to-End, Responsive, Accessibility & Header Audit (`scripts/qa-phase9-verify.mjs`):**
   - Executed via `npm run qa:e2e`.
   - Scans built Next.js client JS chunks (`apps/web/.next/static/chunks/`) for accidental credential/secret leakage, boots compiled NestJS API and Next.js production server on isolated local ports (`14100` & `13100`), verifies HTTP security headers & latency across 10 routes + removed routes (`404`), and drives headless Google Chrome via CDP across **4 viewports** (`1440x900`, `1280x800`, `768x1024`, `375x812`) checking zero horizontal overflow, loaded `<img>` assets + `alt` text, accessible `<main>`/`<h1>` landmarks and form labels, zero JS runtime exceptions, landing/shop business-rule isolation, interactive light/dark theme toggle, and mobile navigation drawer interaction.

---

## 2. Honest Status Classification

Every test report in [`docs/testing/test-results.md`](./test-results.md) explicitly classifies results as:
1. **Implemented and tested** (with exact pass/fail/skip counts and whether stubs were used).
2. **Implemented but requiring interactive / live credential verification** (e.g., interactive Google OAuth consent popup in a real signed-in owner browser session).
3. **Blocked by external dependency** (e.g., local Docker Desktop CLI absent for `docker compose` execution).
