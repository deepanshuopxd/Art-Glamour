# Authentication Architecture — Art Glamour

> **Document Status:** Phase 04 — Implemented in `apps/api/src/modules/auth/` & `apps/web/src/app/(login|verify-phone|account)/` (Live Google OAuth Client ID & Production SMS Credentials Pending Owner Input)  
> **Last Updated:** 2026-12-14

---

## 1. Dual Identity Model

Art Glamour enforces strict separation between **Google Authentication** and **Mobile Phone OTP Verification**:

- **Google OAuth 2.0 / OIDC** verifies the customer's Google email (`UserIdentity(GOOGLE)`), **NOT** their phone number.
- **Phone OTP Verification** verifies possession of the customer's mobile number (`User.phoneVerifiedAt`) before order placement or phone-based login.

---

## 2. Google OIDC Verification Rules

1. Frontend completes Google Sign-In and passes the Google ID Token to `POST /api/v1/auth/google`.
2. Backend uses official Google public keys (JWKS via `google-auth-library`) to verify:
   - Cryptographic signature
   - `iss` (`https://accounts.google.com` or `accounts.google.com`)
   - `aud` matches `GOOGLE_CLIENT_ID`
   - `exp` (not expired)
   - `email_verified === true`
3. Frontend never receives Google Client Secret or session signing keys.

---

## 3. Lowest-Cost Phone OTP Provider Evaluation

| Option | Upfront / Monthly Cost | Regional Notes (India + Global) | Recommendation |
| :--- | :--- | :--- | :--- |
| **Firebase Authentication (Phone Auth)** | **\$0** on Spark/free daily quota (test numbers unlimited in dev; low daily free SMS quota before Blaze pay-as-you-go applies) | Works cleanly in India without setting up DLT upfront during low-volume testing; backend verifies signed Firebase ID token (`firebase-admin`) | **Recommended Initial Provider** for low-cost launch & dev |
| **MSG91 / Fast2SMS (India Commercial SMS)** | Pay-per-SMS (~₹0.15–₹0.25/SMS) + mandatory Indian **TRAI DLT entity/template registration** (operator fee applies) | Best high-volume India delivery once commercial order volume scales | **Phase-2 Commercial Upgrade** via pluggable `OtpProvider` adapter |
| **Twilio Verify** | Pay-per-verification (~$0.05/verification + SMS fee) | Global reliability, higher per-OTP cost in India | Optional fallback adapter |

> **Security Safeguard:** Regardless of adapter, OTP codes are never logged in production, expire within 5 minutes, allow max 5 verification attempts, enforce send cooldowns, and cannot be reused.

---

## 4. Account Linking Policy

- If a customer signs in with Google and later verifies a phone number **already linked to a different `User` account**:
  - **Never merge automatically.**
  - Require explicit confirmation + verified proof of ownership of the target identity (active Google session + valid fresh OTP verification on that phone) before merging carts/orders or rejecting with a clear conflict explanation.

---

## 5. Session Security

- Server-side `Session` rows stored in PostgreSQL (hashed session token in DB, opaque token in cookie `ag_session`).
- Cookie flags: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` (enabled in production HTTPS).
- Absolute expiry (e.g., 7 days for customers, shorter 8–12 hours for admin sessions) + immediate DB revocation on logout or password/security change.
