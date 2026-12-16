# Deployment Guide — Art Glamour

> **Document Status:** Phase 00 — Deployment Preparation Outline (No Public Deployment Performed)  
> **Last Updated:** 2026-12-14

---

## 1. Pre-Deployment Checklist (To Complete in Phase 10)

- Owner approval received for selected hosting provider, domain, OTP provider, and payment gateway.
- Production environment variables configured securely via host secrets manager (never committed to Git).
- `prisma migrate deploy` tested against staging snapshot before production rollout.
- Automated PostgreSQL backup schedule verified (daily encrypted `pg_dump` stored in Cloudflare R2 / off-server storage) + restore drill documented.
- HTTPS / TLS enforced via Cloudflare + HTTP-only `Secure` session cookies enabled.
- Health check probes (`/api/v1/health`), structured logs, and rollback steps verified.

*(Detailed step-by-step commands will be populated once `apps/web`, `apps/api`, and `infrastructure/docker/` are implemented in Phases 02–08.)*
