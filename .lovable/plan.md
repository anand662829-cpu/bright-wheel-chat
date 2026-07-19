## Scope

Three shipping tracks. Each is independent so you can approve all or a subset.

---

### Track A — Semantic product matching (embeddings)

Goal: buyer types "white office chair" and also gets ergonomic / mesh / executive chairs.

**Database (one migration)**
- `create extension if not exists vector`
- Add `search_embedding halfvec(3072)` column on `public.products`, plus `embedding_updated_at timestamptz`
- HNSW index on the halfvec cast, cosine ops
- `match_products(query_embedding halfvec, match_count int, p_city text)` RPC — returns product rows ranked by cosine similarity, with a soft geo boost when `p_city` matches `seller_profiles.city`
- Grants: `execute` to `anon` + `authenticated`

**Edge functions**
- `embed-product` — trigger-callable + on-demand; takes `product_id[]`, embeds `name + short_description + category + brand + material + tags` via Lovable AI Gateway (`google/gemini-embedding-001`), writes `search_embedding`. Called from `MyProducts` save flow and a one-off backfill.
- `semantic-search` — takes `{ q, city? }`, embeds the query, calls `match_products`, returns products. Public (no JWT).
- Backfill script wired as an admin button in `PlatformSettings` → "Re-index products" (calls `embed-product` in batches of 50).

**Frontend**
- `Search.tsx` — when query string has ≥3 words OR user toggles "AI search", call `semantic-search` instead of the current ILIKE path; keep keyword search as fallback if edge function errors.
- New home hero component `AiDiscoveryBar` — big "What are you looking for?" input above categories; submits to `/search?q=...&ai=1`.
- Auto-reindex a product when its name/description/category changes (call edge function after `MyProducts` save).

---

### Track B — Programmatic city × category SEO

Goal: `/suppliers/pvc-pipe/chennai` style pages, and every combo shipped in `sitemap.xml`.

**Route**
- New route `/suppliers/:categorySlug/:citySlug` → new page `SuppliersByCityCategory.tsx`
  - Resolves category by slug, city by slug (title-cased match against `seller_profiles.city`)
  - Lists approved sellers with active products in that category × city, ordered by trust score
  - SEO block: dynamic title `"{Category} Manufacturers & Suppliers in {City} | BharatTrade"`, meta description, canonical, `ItemList` + `LocalBusiness` JSON-LD per seller, single H1, breadcrumbs
  - Empty-state still renders a valid page (so Google keeps the URL) with "No verified suppliers yet — post a requirement" CTA and links to nearby cities
- Add a "Suppliers in your city" strip on the category page linking to the top 6 city pages for that category.

**Sitemap**
- Replace static `public/sitemap.xml` with `scripts/generate-sitemap.ts` wired to `predev` / `prebuild`
- Entries: static routes + every active category slug + every `(category, city)` pair that has ≥1 active seller (pulled from Supabase at build time with the service key from `.env` locally — falls back to categories-only if unreachable)
- `public/robots.txt` gets a `Sitemap:` directive pointing at the published URL

---

### Track C — Product page action bar (4 buttons)

Replace the current CTA area on `ProductDetail.tsx` with a single sticky action bar (desktop: right column; mobile: bottom sheet, replacing the current "Enquire Now" sticky):

1. **WhatsApp Supplier** — `https://wa.me/91<digits>?text=<prefilled product URL + name>`. Hidden when `seller.whatsapp` is empty. Uses new `whatsapp` seller field already present in `EditProfile`.
2. **Call Supplier** — `tel:+91...`. **Hidden when `seller.phone` is empty** (per your choice).
3. **Request Quote** — opens the existing `EnquiryForm` dialog.
4. **Send Requirement** — navigates to `/post-requirement?category=<id>&product=<id>` prefilled.

Each click fires the existing `useIntentTracking` signal (`whatsapp_click`, `call_click`, `enquiry`, `rfq_edit`) so seller analytics attributes them correctly.

---

## Technical notes

- Embeddings use `halfvec(3072)` because the Lovable AI Gateway default (`google/gemini-embedding-001`) returns 3072-dim vectors and pgvector's HNSW needs the halfvec cast above 2000 dims.
- Search RPC's geo boost: `similarity + (case when lower(sp.city)=lower(p_city) then 0.05 else 0 end)` — nearby suppliers rank first without hard-filtering by city.
- Sitemap generator will use the Supabase JS client with `VITE_SUPABASE_URL` + publishable key (public reads only — safe at build time).
- No changes to admin/seller sidebar in this plan; if you still see the seller navy sidebar not applying, that's a separate hard-refresh / cache issue — say the word and I'll investigate in a follow-up turn.

---

## Out of scope (call out for a later turn)

- "AI Buyer Discovery" conversational agent (LLM chat that suggests products/suppliers) — the semantic search bar covers the search-friction part; a full chat agent is a larger build.
- Cross-sell "Buyers also enquired" recommender — noted, not in this batch.
- Smart multi-facet search index (brand/material/color/size/usage/synonyms) — semantic embeddings partly solve this; a structured facet index is a separate track.
