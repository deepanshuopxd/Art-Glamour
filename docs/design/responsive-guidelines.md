# Responsive Guidelines — Art Glamour

> **Document Status:** Phase 02 — Responsive Grid, Mobile Drawer & Breakpoints Implemented in `apps/web`  
> **Last Updated:** 2026-12-14

---

## 1. Target Breakpoints

| Breakpoint | Width | Primary Layout Behavior |
| :--- | :--- | :--- |
| **Mobile** | `360px – 639px` | Single-column flow, bottom/drawer mobile nav, sticky mobile "Add to Cart" / "Checkout" bar on PDP & Cart, swipeable product image gallery |
| **Tablet** | `640px – 1023px` | 2-column product grid, collapsible filter drawer, stacked checkout summary above/below payment step |
| **Laptop** | `1024px – 1279px` | 3-column product grid, persistent sidebar filters in catalog, split-pane PDP (gallery left, options right) |
| **Desktop** | `1280px+` (`max-w-7xl` container) | 3–4 column catalog grid, generous storytelling editorial margins, two-column checkout (`60/40`), full multi-column admin data tables |

---

## 2. Mobile-First Priorities

1. **Touch Targets:** Minimum `44x44px` tap targets for navigation links, variant chips, quantity steppers, and cart drawers.
2. **Media Aspect Ratios:** Product imagery uses consistent `aspect-[4/5]` or `aspect-square` containers with `object-cover` so tall vertical pieces (`1000158089.jpg`) and square pieces (`1000158082.jpg`) align cleanly in grids while allowing full uncropped zoom on PDP lightbox.
3. **Admin Responsiveness:** Admin order tables gracefully collapse into structured order summary cards on mobile/tablet so the business owner can manage estimates and cancellation requests directly from a phone if needed.
4. **Prevent Horizontal Overflow:** `overflow-x-hidden` safeguards paired with fluid `clamp()` typography and responsive tables.
