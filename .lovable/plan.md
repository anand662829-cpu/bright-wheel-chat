# Rebrand to Upcurv Trade + SEO Generation Engine

Two workstreams. Ship #1 first (fast, unblocks everything), then #2 in phased milestones.

---

## Workstream 1 — Rebrand to Upcurv Trade

**Scope:** replace every user-visible "BharatTrade" / "bharattrade.upcurv.in" reference with **Upcurv Trade** / **upcurvtrade.upcurv.in**. Purely find-and-replace + metadata; no logic changes.

**Files to update:**
- `index.html` — title, description, keywords, OG, Twitter, canonical, JSON-LD (Organization, WebSite), lang
- `public/robots.txt` — sitemap URL host stays on Supabase functions (unchanged); no BharatTrade string there
- `public/sitemap.xml` — no brand string
- `public/rss.xml` — brand strings
- `supabase/functions/sitemap-xml/index.ts` — `BASE` constant
- `supabase/functions/rss-products/index.ts` — brand + BASE
- `supabase/functions/notify-indexnow/index.ts` — host
- All `src/pages/**` with hardcoded `bharattrade.upcurv.in` (CategoryPage, ProductDetail, SellerProfile, LocalLandingPage, FindBusinesses, SuppliersByCityCategory, Home, About, Contact, etc.)
- `src/components/layouts/MarketplaceLayout.tsx` (footer brand)
- `src/components/layouts/DashboardLayout.tsx` (topbar brand)
- `src/pages/Auth.tsx` (brand)
- Any email templates in `supabase/functions/send-email`

**Approach:** single sweep — ripgrep for `BharatTrade` and `bharattrade.upcurv.in`, replace all. Add a `src/lib/site.ts` exporting `SITE_NAME`, `SITE_URL`, `SITE_TAGLINE` and switch all future references to it so the next rebrand is one line.

---

## Workstream 2 — SEO Generation Engine (TradeIndia-style scale)

Goal: every supplier action auto-generates dozens of ranked pages. Built in **4 phases** so we ship value continuously instead of a 3-week silent build.

### Phase A — Foundation (data model + slug/meta engine)

**New tables (single migration):**
- `seo_metadata` — polymorphic `(entity_type, entity_id)` → `title, description, keywords, og_image, canonical, json_ld, generated_at`. Cached, regenerated on entity update.
- `slugs` — global slug registry `(entity_type, entity_id, slug UNIQUE)` to prevent collisions across products/categories/cities/brands.
- `redirects` — old slug → new slug (301) when suppliers edit product names.
- `brands` — `id, name, slug, description, logo_url`.
- `product_brands` — join table.
- `product_faqs` — `product_id, question, answer, position` (AI-generated, editable).
- `internal_links` — `(from_entity, to_entity, anchor, weight)` for the linking engine.
- `buying_guides` — `slug, category_id, title, body_md, faq_json`.

All with GRANTs + RLS.

**Slug engine:** `src/lib/seo/slugs.ts` — deterministic slugify + collision-suffix; called on product/category/seller/brand insert via edge function trigger.

**Meta generator:** edge function `generate-seo-metadata` — takes an entity, produces title/description/keywords using the templates you described (`"{Product} Manufacturer in {City} | {Brand} {Product}"` etc.), writes to `seo_metadata`. Triggered on insert/update via Postgres trigger → `pg_net` HTTP call, or client-side after mutation.

### Phase B — Page-type expansion (the "millions of URLs" part)

**New public routes** (all read from generated metadata, use `<Helmet>`):
- `/manufacturers/:categorySlug` — category-scoped manufacturer directory
- `/manufacturers/:categorySlug/:citySlug` — city + category manufacturers
- `/exporters/:categorySlug`, `/exporters/:categorySlug/:citySlug`
- `/suppliers/:categorySlug` (already have city variant)
- `/brand/:brandSlug` and `/brand/:brandSlug/:categorySlug`
- `/city/:citySlug` — city hub listing categories + suppliers
- `/city/:citySlug/:categorySlug` — canonical location page
- `/company/:sellerSlug/:productSlug` — deep supplier-product URL (301 alias of product page for extra long-tail)
- `/guides/:categorySlug` — buying guide (from `buying_guides`)

Each renders from Supabase queries + `seo_metadata` cache. Add all to sitemap edge function.

### Phase C — Auto-content on publish (the differentiator)

Edge function `on-product-publish` triggered after `products` insert/update:
1. Generate slug via `slugs` table
2. Call Lovable AI Gateway (google/gemini-2.5-flash) to produce: unique 150–250 word description, 6–8 FAQs, 5 keywords, meta title/desc
3. Write to `seo_metadata` + `product_faqs`
4. Resolve related products (same category + same brand + same city) → write to `internal_links`
5. Ping IndexNow (already have `notify-indexnow`) for the product URL + affected category/city/brand/supplier URLs
6. Bump `updated_at` on category/city/brand pages so sitemap `lastmod` refreshes

Image optimization: on upload, run edge function that renames to `{product-slug}-{n}.webp`, sets alt text from product name+city, stores in `products` bucket. (Compression via `sharp` in edge function or client-side.)

### Phase D — On-page rendering

Update `ProductDetail.tsx`, `CategoryPage.tsx`, `SellerProfile.tsx`, `LocalLandingPage.tsx` to:
- Pull cached `seo_metadata` (JSON-LD, meta) instead of computing inline
- Render **FAQ section** from `product_faqs` with FAQPage schema
- Render **Related products** (from `internal_links` + fallback query)
- Render **Breadcrumb** with schema (Home › Industry › Category › Subcategory › Product)
- Render **"People also searched"** block linking to sibling city/brand/manufacturer pages
- Render **"Top suppliers"**, **"Popular brands"**, **"Cities"** on category pages
- Add `<link rel="canonical">` from `seo_metadata`

### Phase E — Sitemap expansion

Extend `sitemap-xml` edge function with sections: `brands`, `cities`, `manufacturers`, `exporters`, `guides`, `company-products`, `images` (image sitemap). Split products sitemap into 5k-row pages (already stubbed).

---

## Ship order (concrete milestones)

1. **This turn:** Workstream 1 rebrand — every string, canonical, and BASE constant flipped to Upcurv Trade / upcurvtrade.upcurv.in. Ship.
2. **Next:** Phase A migration (seo_metadata, slugs, redirects, brands, product_faqs, internal_links, buying_guides) + slug engine.
3. **Then:** Phase B routes (manufacturers/exporters/city/brand/guides pages, wired into sitemap).
4. **Then:** Phase C `on-product-publish` edge function (AI description + FAQs + IndexNow fanout).
5. **Then:** Phase D on-page renders + Phase E sitemap.

---

## Technical section

- **AI:** Lovable AI Gateway, `google/gemini-2.5-flash` for description/FAQ generation (fast + cheap; use `pro` for buying guides only). Prompts kept in `supabase/functions/_shared/prompts.ts`.
- **Slug collision:** `slugs` table `UNIQUE(slug)`; on collision append `-2`, `-3`, …
- **Canonical strategy:** each entity has exactly one canonical URL in `seo_metadata.canonical`. Alias routes (`/company/:sellerSlug/:productSlug`) render the same content but emit the canonical.
- **Sitemap `lastmod`:** trigger updates `entity.updated_at` on any dependent change (new product → touch category + city + brand + supplier rows).
- **Trigger vs client-side:** use client-side `notifyIndex()` + Supabase edge invoke after mutations (already the pattern here) rather than Postgres HTTP triggers — simpler, no `pg_net` dep.
- **SSR limitation:** still a Vite SPA — Google/Bing execute JS so Helmet works, but LinkedIn/Slack previews will lag. Static `index.html` OG stays as fallback (updated in Workstream 1).
- **RLS:** `seo_metadata`, `internal_links`, `product_faqs`, `buying_guides`, `brands`, `slugs`, `redirects` → public `SELECT` (they're for crawlers), write restricted to service_role + admin.

Approve to start with Workstream 1 rebrand, or say "plan only phase A" / "skip guides" / etc. to adjust before I build.

