## Goal
Pivot the platform to a **seller-only + anonymous buyer** model (like IndiaMART for large buyers), fix the broken seller registration flow, and expand seller/admin portal features.

---

## 1. Remove Buyer Role & Buyer Portal

**Routes removed from `src/App.tsx`:**
- `/buyer`, `/buyer/requirements`, `/buyer/leads`, `/buyer/saved`

**Files deleted:**
- `src/pages/buyer/Dashboard.tsx`
- `src/pages/buyer/MyRequirements.tsx`
- `src/pages/buyer/MyLeads.tsx`
- `src/pages/buyer/SavedSuppliers.tsx`

**Layout cleanup:**
- Remove `buyer` from `DashboardLayout` & `DashboardSidebar` role unions and link lists.
- Update `Auth.tsx` so signup only creates **seller** accounts (role selector removed; default = `seller`).
- Update header/nav CTAs: replace "Buyer login" with "Post Requirement" (anonymous RFQ) and "Sell on B2B Market".

**Buyer-facing flows stay public & anonymous:**
- Browsing products, viewing seller profiles, posting an RFQ, and sending enquiries all work **without login** (already tracked via `useIntentTracking` session_id).
- Anonymous RFQs save to `requirements` with `buyer_id = NULL` + contact name/phone/email captured inline.

---

## 2. Fix Seller Registration Bug

**Problem:** After signup as seller, app says "not registered as seller."

**Root cause:** `handle_new_user()` only creates a row in `profiles` + `user_roles`. It never creates a `seller_profiles` row, so seller pages that query `seller_profiles` by `user_id` come back empty and treat the user as unregistered.

**Fix (migration):**
- Update `handle_new_user()` trigger: when `role = 'seller'`, also `INSERT INTO seller_profiles (user_id, business_name, status)` with `status = 'pending'` and a sensible default `business_name` (full_name fallback).
- Backfill: insert missing `seller_profiles` rows for existing seller users.
- Ensure the trigger is actually attached to `auth.users` (the schema shows the function exists but no triggers are listed — this is the real bug).

**Frontend:**
- `seller/Dashboard.tsx` and other seller pages: if `seller_profiles` row exists but `status != 'approved'`, route to `/seller/onboarding` instead of showing "not registered."

---

## 3. Fix Schema Drift Causing 400s

Network logs show repeated `column categories.display_order does not exist` errors.

**Migration adds missing columns:**
- `categories.display_order INT DEFAULT 0`
- Verify `categories.level`, `categories.parent_id` exist for sub-category dropdowns.
- Seed top-level categories + sub-categories if empty.

---

## 4. IndiaMART-Style Feature Expansion

**Public marketplace:**
- **Post Your Requirement** prominent CTA on Home/Header — anonymous multi-step form (category → specs → quantity → contact) feeding `requirements` + auto-matching via Engine 3.
- **"Best Price" widget** on product cards & detail page — shows lowest verified price among matching sellers + "Get Best Quote" button.
- **Bulk-buyer badge & filters** — MOQ slider, "Wholesale only" toggle, GST-verified filter.
- **Trending products / Top categories / Featured sellers** carousels on Home.
- **City-wise supplier browse** (`/suppliers/:city`).
- **Compare suppliers** (up to 4) side-by-side: trust score, response time, certifications, price band.

**Seller portal additions:**
- **Catalog bulk upload** (CSV/Excel) page.
- **Quote/Quotation builder** — respond to RFQs with itemized quote PDF.
- **Buy Leads marketplace** — browse unassigned RFQs and purchase using lead credits (uses Engine 6 pricing).
- **Trust Score breakdown widget** (KYC, response, reviews, deals).
- **Business card / mini-site preview** with shareable link.
- **WhatsApp/Email enquiry notifications toggle** in availability page.

**Admin portal additions:**
- **Lead Pool monitor** — real-time view of RFQs, assignment status, SLA timers.
- **Revenue dashboard** — subscriptions + lead-credit sales, MRR, ARPU charts (Zoho-style).
- **Category performance heatmap.**
- **Seller verification queue** with KYC document viewer and one-click approve/reject + reason.
- **Bulk seller actions** (suspend, feature, notify).
- **Announcement banner manager.**

---

## 5. Technical Notes

- DB migrations needed for: `handle_new_user` trigger rewrite + attach to `auth.users`, `categories.display_order`, optional new tables (`lead_credits`, `quotations`, `supplier_comparisons` later).
- All anonymous RFQ inserts need a permissive RLS policy on `requirements` for `anon` role (insert-only, no select).
- Slug-based routes already in place — keep.
- Keep changes scoped: this plan does **not** touch payment integration or WhatsApp wiring (separate follow-up).

---

## Open Questions Before I Build

1. Should existing buyer-role accounts be **auto-converted to sellers**, kept as read-only public visitors, or hard-deleted?
2. For anonymous RFQs, do you want **phone OTP verification** before submission, or just a captcha?
3. IndiaMART features are large — should I deliver this in **one big pass** or phase it (Phase A: fixes + buyer removal + anonymous RFQ; Phase B: bulk upload, quotations, buy-leads; Phase C: admin revenue/heatmap dashboards)?
