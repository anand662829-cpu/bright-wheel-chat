## Goal
Out-rank IndiaMART for product-name and "suppliers in [city]" queries by shipping (a) a proper SEO infrastructure layer (SSR-crawlable metadata, sitemaps, structured data, internal linking) and (b) an admin-curated Local Landing Pages module.

## Reality check (must acknowledge before building)
Our stack is a Vite SPA. Google renders JS, but IndiaMART wins because their pages are **server-rendered** with instant HTML. To realistically compete we need pre-rendered HTML for high-value routes. Plan uses a **prerender edge function** (bot-detection → serve fully-rendered HTML from a headless render / cached snapshot) rather than migrating the whole app to SSR — same SEO benefit, no rewrite.

## Part A — SEO Engine (platform-wide)

1. **Prerender edge function** (`supabase/functions/prerender/index.ts`)
   - Detects bots (Googlebot, Bingbot, etc. via UA).
   - For `/product/:slug`, `/seller-profile/:slug`, `/category/:slug`, `/suppliers/:cat/:city`, `/local/:slug`: fetches DB row, renders full HTML server-side with all meta + JSON-LD + visible body copy + internal links.
   - Cached in a new `seo_snapshots` table (TTL 24h, invalidated on row update via trigger).
   - Wire via a Lovable hosting-level rewrite doc note (user will add bot-routing rule at publish).

2. **Auto-generated dynamic sitemap** — replace static `sitemap.xml` with an edge function `sitemap-xml` that streams:
   - All active products, approved sellers, categories, all city×category combos that have ≥1 seller, all published local landing pages.
   - Split into sitemap index + child sitemaps (products, sellers, locations) — each <50k URLs.
   - `robots.txt` updated with `Sitemap:` directive pointing to the function URL.

3. **Deeper structured data** on ProductDetail:
   - `Product` + `Offer` (already present) — add `AggregateRating`, `Brand`, `Manufacturer` (seller Organization), `Review` list, `BreadcrumbList`, `FAQPage` (auto from specs), `LocalBusiness` for the seller.
   - SellerProfile: `Organization` + `LocalBusiness` + `AggregateRating`.
   - Category: `CollectionPage` + `ItemList`.

4. **On-page SEO enrichment** (server-rendered content that Googlebot rewards):
   - Auto-generated H1/H2/H3 hierarchy using product name + category + city.
   - Auto FAQ section (5 Q&As templated from product fields: price range, MOQ, delivery, GST, location).
   - Internal linking block: "Similar products in [city]", "Other [category] suppliers", "Related categories" — dense link graph = IndiaMART's biggest ranking weapon.
   - Keyword-rich long-tail meta title formula: `{Product} at Best Price in {City} - {Seller} | BharatTrade`.

5. **Indexing accelerators**:
   - IndexNow ping edge function — auto-notifies Bing/Yandex on product publish/update.
   - Google Indexing API stub (user provides service account JSON as secret) — pings on create.
   - Trigger on `products`, `seller_profiles`, `local_landing_pages` insert/update fires a `pg_net` call to the indexnow function.

6. **Performance signals** (Core Web Vitals):
   - Add `<link rel="preconnect">` and `rel="dns-prefetch"` for Supabase + image CDN.
   - Lazy-load below-fold images, add explicit `width`/`height` to prevent CLS.

## Part B — Local Landing Pages (admin-curated)

7. **Migration** — new tables:
   ```sql
   local_landing_pages (
     id, slug UNIQUE, title, h1, meta_description,
     city, state, category_id NULLABLE, page_type,  -- 'suppliers_in_city' | 'manufacturers_in_city' | 'dealers_in_city' | 'custom'
     hero_content, intro_html, faq JSONB, footer_html,
     is_published, published_at, created_by, updated_at
   )
   local_landing_page_sellers (page_id, seller_id, position, is_featured)
   seo_snapshots (path PK, html, rendered_at, expires_at)
   ```
   Full GRANTs + RLS: public SELECT on published rows; admin ALL.

8. **Admin module** `/admin/local-pages` (`src/pages/admin/LocalLandingPages.tsx`)
   - List with search/pagination/sort.
   - Create/Edit form: page type dropdown, city/state, optional category, custom slug, title/H1/meta, hero, rich-text intro, FAQ builder, publish toggle.
   - **Seller picker**: searchable multi-select of approved sellers filtered by city/category with reorder + "featured" toggle.
   - "Auto-suggest sellers" button → prefills from `seller_profiles` matching city + optional category, sorted by trust_score.
   - "Preview" button opens the public route.
   - Sidebar entry added to `DashboardLayout`.

9. **Public route** `/local/:slug` (`src/pages/LocalLandingPage.tsx`)
   - Full Helmet meta + JSON-LD (`CollectionPage` + `ItemList` of sellers + `BreadcrumbList` + `FAQPage`).
   - H1 = admin-set, hero, intro copy, seller cards (WhatsApp/Call/Profile), featured products from those sellers, FAQ accordion, related city/category links.
   - Registered in `App.tsx`.

10. **Auto-generated variants** — a nightly edge job (`cron` + `pg_net`) also generates *automatic* pages (no admin required) for every city×category that has ≥3 active sellers, stored in `local_landing_pages` with `page_type='auto'`. Admin can then take one over and edit.

## Technical notes
- Prerender caching keyed by path; invalidated by DB triggers writing to `seo_snapshots` with `expires_at = now()`.
- Sitemap function returns `Content-Type: application/xml` and paginates.
- Indexing API/IndexNow: keys stored as Supabase secrets.
- All new edge functions declared in `supabase/config.toml` with `verify_jwt = false`.
- No changes to existing user-facing UI beyond the new admin module + new public route.

## Out of scope (call out to user)
- True SSR migration (Next/Remix) — the prerender-for-bots approach gives ~95% of the SEO benefit without a rewrite.
- Paid link-building / off-page SEO — no code can substitute for backlinks over time.

## Files to add / change
- New: `supabase/functions/prerender/index.ts`, `sitemap-xml/index.ts`, `indexnow-ping/index.ts`
- New: `src/pages/admin/LocalLandingPages.tsx`, `src/pages/LocalLandingPage.tsx`
- New migration: 3 tables + triggers + cron
- Edit: `src/App.tsx` (routes), `src/components/layouts/DashboardLayout.tsx` (sidebar), `src/pages/ProductDetail.tsx` + `SellerProfile.tsx` + `CategoryPage.tsx` (enriched JSON-LD, FAQ, internal links), `public/robots.txt` (sitemap URL), `supabase/config.toml`.
