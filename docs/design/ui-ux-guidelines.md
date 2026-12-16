# UI/UX Guidelines — Art Glamour

> **Document Status:** Phase 02 — Pre-Login Storytelling Flow & Storefront UX Implemented in `apps/web`  
> **Last Updated:** 2026-12-14

---

## 1. Pre-Login Storytelling Landing Page Flow

Visitors land on a **narrative scrolling journey** before seeing any login gate:

1. **Chapter 1 — Hero & Promise:** Full-width cream & warm white canvas introducing *"Crafting Memories in Resin"* with the Art Glamour crest, hero visual highlighting real handmade resin work, and dual CTAs: **Explore Creations** (amber-orange button) and **Preserve a Memory** (custom orders).
2. **Chapter 2 — The Resin Story (3-Step Craft Narrative):**
   - *01. Cherished Keepsakes* — Wedding varmalas, anniversary roses, sacred emblems, and personal milestones.
   - *02. Hand-Poured Precision* — Layered crystal resin, pressed florals, amber pigments, and genuine gold leaf accents.
   - *03. Cured to Heirloom Gloss* — Hand-sanded edges and glass-like protection meant to last for decades.
3. **Chapter 3 — Craft Categories Showcase:** Interactive visual cards grounded in actual Art Glamour work (Varmala Preservation, Nameplates, Jewellery & Bangles, Engagement & Pooja Platters, Floral Frames).
4. **Chapter 4 — Featured & Best-Selling Pieces:** Clean product cards with quick-view / direct PDP links; clearly distinguish ready-to-ship vs. made-to-order custom items.
5. **Chapter 5 — Studio Process & Video Stories (Growth-Ready):** Dedicated section ready for the owner's upcoming studio reels/pouring videos and behind-the-scenes clips (with graceful fallback layout when video count is initially zero or growing).
6. **Chapter 6 — Customer Love & Satisfaction Showcase:** Admin-curated customer stories, photos, and testimonials (never populated with fake customer reviews; clearly labeled or seeded only with owner-approved content).
7. **Chapter 7 — Custom Order Invitation & Footer:** Warm call-to-action to start a bespoke piece + newsletter/updates + trust policies.

---

## 2. UX Interaction Standards

- **Zero Login Friction for Browsing:** Guests can read the story, browse categories, customize product options in a preview state, and add items to cart without logging in. Authentication is requested smoothly at checkout or when saving wishlist/orders.
- **Explicit Customization Clarity:** Because bespoke resin pieces (e.g., nameplates, varmala frames, ring platters) require names, dates, and photo/flower shipping coordination, PDPs present clear structured inputs and customization checklists.
- **Honest Delivery & Cancellation UX:**
  - Customer order tracking explicitly states *"Estimated Delivery Date (Set & Confirmed by Art Glamour Studio)"* with timeline history.
  - Eligible orders show a **"Request Cancellation"** button (never *"Cancel Order"*), opening a clear confirmation modal explaining that the studio owner reviews each request (especially important for custom resin pours already in progress).
- **Mandatory UI States:** Every asynchronous screen must implement **Skeleton Loading**, **Empty State** (with helpful next action), **Inline Error State** (with retry), **Toast Feedback**, and **Destructive Action Confirmation Dialogs**.
- **Restrained Motion:** Smooth fade/reveal transitions using Framer Motion (`duration: 0.35s–0.5s`, easing `[0.22, 1, 0.36, 1]`), honoring `prefers-reduced-motion: reduce`.
