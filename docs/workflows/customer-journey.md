# Customer Journey — Art Glamour

> **Document Status:** Phase 02 — Discovery, Browse & Customize Implemented in `apps/web` (Auth, Checkout & Tracking Pending Phases 04–06)  
> **Last Updated:** 2026-12-14

---

## 1. End-to-End Customer Flow

1. **Discovery (Pre-Login Storytelling Landing Page):**
   - Customer lands on `/` and reads the Art Glamour craft narrative (*Crafting Memories in Resin*) in the warm orange-white-cream aesthetic.
   - Explores real creations (varmala preservation frames, bangles, earrings, custom nameplates, engagement & pooja thalis), craft process videos, and customer satisfaction stories.
2. **Browse & Customize:**
   - Filters products in `/shop` by category, price, or availability.
   - Opens `/products/[slug]`, chooses variant (size/finish), fills personalization details (e.g., couple names, event date, mantra/text, flower preservation option), and adds to cart.
3. **Authenticate & Verify Mobile:**
   - At checkout (or `/login`), signs in with Google OAuth or Phone OTP.
   - If signed in via Google and mobile number is unverified, completes OTP verification cleanly before confirming checkout.
4. **Checkout & Order Confirmation:**
   - Selects/adds shipping address, reviews server-calculated subtotal, shipping, and taxes, selects payment option, and receives an `AG-YYYY-XXXX` order confirmation.
5. **Tracking, Estimates & Support:**
   - Views order progress timeline in `/orders/[id]`, monitors studio-approved delivery estimates, receives notifications on updates, or submits a **Cancellation Request** if needed (subject to studio admin approval).
