# Enquiry Fix, Seller Analytics & Lead Income Engine

## 1. Fix public enquiry submission (root cause)

The screenshot error `new row violates row-level security policy` / `401 Unauthorized` is **not** an RLS problem — the RLS policies are correct (`Anyone can submit lead` allows `anon` INSERT with `WITH CHECK (true)`). The real cause: the `leads` table (and the intent-tracking tables) have **zero Data-API GRANTs**, so PostgREST rejects the anonymous request before RLS is even evaluated.

Verified via catalog: `leads`, `buyer_intent_signals`, `intent_scores`, and `product_views` have no grants for `anon`/`authenticated`.

**Migration** — add the grants that match existing policies:
- `leads`: `GRANT INSERT` to `anon`; `GRANT SELECT, INSERT, UPDATE, DELETE` to `authenticated`; `GRANT ALL` to `service_role`.
- `buyer_intent_signals`, `product_views`: `GRANT INSERT` (+ `SELECT` where policies allow) to `anon`/`authenticated` so visitor tracking works for logged-out users.
- `intent_scores`: grants matching its policy.
- Run a guarded sweep for any other public tables missing `authenticated`/`service_role` grants (remix artifact), without touching deliberate revokes.

No frontend change needed for the core bug — `EnquiryForm.tsx` already inserts without chaining `.select()`.

## 2. Enquiry dialog — mobile polish

In `EnquiryForm.tsx`, adjust the `DialogContent` so on mobile it has side gaps and rounded corners: `className="max-w-md w-[calc(100%-2rem)] mx-auto rounded-2xl"` (keep desktop look). Ensure buyer-entered name/phone/city are stored in `guest_name`/`guest_phone` + `metadata.buyer_city` (already done) so admin/seller inboxes show real values, never "Anonymous".

## 3. Seller Dashboard — real KPIs (remove hard-coded values)

In `SellerMetricsCards.tsx` the `change={12}` (Product Views) and `change={5}` (Conversion Rate) are hard-coded. Replace with real month-over-month deltas computed in `Dashboard.tsx`:
- Compute current-30-day vs previous-30-day views from `product_views` and leads from `leads`, pass real `viewsChange` / `conversionChange` percentages into the cards (drop the static numbers).
- Fix the Analytics query join `profiles!leads_buyer_id_fkey` (fails for guest leads); use a left join / separate fetch so guest leads still count.

## 4. Extend seller analytics

In `seller/Analytics.tsx`:
- Replace remaining hard-coded `change` props (12, 8) with computed deltas.
- Add a **Revenue / Lead Value** metric card and a **Leads-over-time** trend (reuse `PerformanceChart`/`ZohoStyleChart`).
- Add **Top Categories by interest** (from `buyer_intent_signals.signal_data.category_id`) and **Source breakdown** (from `leads.source`).
- Add **Response-time distribution** and **conversion-by-product** table.

## 5. Lead Income Engine (capture → nurture → convert)

A cohesive engine layered on the existing intent tracking (`useIntentTracking`, `buyer_intent_signals`, `intent_scores`):

**Capture**
- Ensure every high-intent action (product view >30s, call/WhatsApp click, repeated search, RFQ edit) is tracked (hook already supports these — wire any missing call sites on `ProductDetail`, `Search`, `SellerProfile`).
- Exit-intent / scroll-depth prompt reusing `LoginPromptDialog` to capture name+phone before the visitor leaves.

**Score & segment**
- Use `calculate_buyer_intent` RPC to bucket visitors into Cold / Warm / Hot; surface the score on the enquiry receipt and to admins.

**Convert & manipulate**
- Auto-create a `leads` row (source `intent_capture`) when a session crosses a Hot threshold, so sellers get proactive leads, not just form submits.
- Seller-side "Lead Income" view: pending high-intent visitors, suggested follow-up (call/WhatsApp deep links), and estimated lead value from `lead_pricing_config`.

## 6. Enterprise-level architecture pass

Structural hardening (no behavior regressions):
- **Data-API grants baseline**: the sweep in step 1 makes every public table reachable with correct least-privilege grants — the main enterprise gap today.
- **Typed data layer**: consolidate repeated Supabase queries into `src/lib/queries/*` hooks (seller, leads, analytics) so pages share one source of truth and caching.
- **RLS review**: confirm `leads`, `buyer_intent_signals`, `intent_scores` policies are least-privilege after grants; run the linter and fix flagged issues.
- **Observability**: standardize error toasts + console logging around Supabase calls; ensure `send-email` failures are non-blocking (already best-effort).
- **Config**: keep `verify_jwt=false` only for functions that truly need anonymous access.

## Technical notes
- All DB changes go through one migration (grants + any policy tweaks). Frontend changes are separate and depend on the migration + regenerated types.
- The enquiry bug is fixed purely by the grants migration; everything else is additive UI/logic.

## Suggested order
1. Grants migration (unblocks enquiry immediately).
2. Enquiry dialog mobile polish.
3. Dashboard/analytics real KPIs.
4. Lead income engine.
5. Architecture/query-layer refactor.
