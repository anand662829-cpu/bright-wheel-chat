// Dynamic sitemap index + child sitemaps for SEO.
// GET /                 -> sitemap index
// GET /?s=static        -> static routes
// GET /?s=products      -> products (paginated by ?p=)
// GET /?s=sellers       -> approved sellers
// GET /?s=categories    -> categories
// GET /?s=local         -> published local landing pages
// GET /?s=citycategory  -> auto city x category permutations
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const BASE = "https://bright-wheel-chat.lovable.app";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
};

function urlset(entries: { loc: string; lastmod?: string; changefreq?: string; priority?: string }[]) {
  const urls = entries
    .map((e) =>
      `  <url><loc>${escapeXml(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}${e.changefreq ? `<changefreq>${e.changefreq}</changefreq>` : ""}${e.priority ? `<priority>${e.priority}</priority>` : ""}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function slugifyCity(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const section = url.searchParams.get("s");
  const sb = createClient(SUPABASE_URL, SERVICE_ROLE);

  try {
    if (!section) {
      // sitemap index
      const idx = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${BASE}/functions/v1/sitemap-xml?s=static</loc></sitemap>
  <sitemap><loc>${BASE}/functions/v1/sitemap-xml?s=categories</loc></sitemap>
  <sitemap><loc>${BASE}/functions/v1/sitemap-xml?s=sellers</loc></sitemap>
  <sitemap><loc>${BASE}/functions/v1/sitemap-xml?s=products</loc></sitemap>
  <sitemap><loc>${BASE}/functions/v1/sitemap-xml?s=local</loc></sitemap>
  <sitemap><loc>${BASE}/functions/v1/sitemap-xml?s=citycategory</loc></sitemap>
</sitemapindex>`;
      return new Response(idx, { headers: HEADERS });
    }

    if (section === "static") {
      const paths = ["/", "/categories", "/search", "/post-requirement", "/requirements", "/about", "/contact", "/privacy-policy", "/terms-of-service", "/refund-policy"];
      return new Response(urlset(paths.map((p) => ({ loc: BASE + p, changefreq: "weekly", priority: p === "/" ? "1.0" : "0.6" }))), { headers: HEADERS });
    }

    if (section === "categories") {
      const { data } = await sb.from("categories").select("slug, updated_at").order("name");
      return new Response(urlset((data || []).map((c: any) => ({ loc: `${BASE}/category/${c.slug}`, lastmod: c.updated_at?.slice(0, 10), changefreq: "daily", priority: "0.8" }))), { headers: HEADERS });
    }

    if (section === "sellers") {
      const { data } = await sb.from("seller_profiles").select("slug, id, updated_at").eq("status", "approved").limit(10000);
      return new Response(urlset((data || []).map((s: any) => ({ loc: `${BASE}/seller-profile/${s.slug || s.id}`, lastmod: s.updated_at?.slice(0, 10), changefreq: "weekly", priority: "0.7" }))), { headers: HEADERS });
    }

    if (section === "products") {
      const page = Number(url.searchParams.get("p") || 0);
      const from = page * 5000;
      const to = from + 4999;
      const { data } = await sb.from("products").select("slug, id, updated_at").eq("is_active", true).range(from, to);
      return new Response(urlset((data || []).map((p: any) => ({ loc: `${BASE}/product/${p.slug || p.id}`, lastmod: p.updated_at?.slice(0, 10), changefreq: "weekly", priority: "0.7" }))), { headers: HEADERS });
    }

    if (section === "local") {
      const { data } = await sb.from("local_landing_pages").select("slug, updated_at").eq("is_published", true).limit(10000);
      return new Response(urlset((data || []).map((p: any) => ({ loc: `${BASE}/local/${p.slug}`, lastmod: p.updated_at?.slice(0, 10), changefreq: "weekly", priority: "0.8" }))), { headers: HEADERS });
    }

    if (section === "citycategory") {
      // Derive city x category from active products
      const { data: prods } = await sb.from("products").select("category_id, categories:category_id(slug), seller_profiles:seller_id(city)").eq("is_active", true).limit(5000);
      const set = new Set<string>();
      for (const p of prods || []) {
        const catSlug = (p as any).categories?.slug;
        const city = (p as any).seller_profiles?.city;
        if (catSlug && city) set.add(`${catSlug}||${slugifyCity(city)}`);
      }
      const entries = Array.from(set).map((k) => {
        const [cat, city] = k.split("||");
        return { loc: `${BASE}/suppliers/${cat}/${city}`, changefreq: "weekly" as const, priority: "0.8" };
      });
      return new Response(urlset(entries), { headers: HEADERS });
    }

    return new Response("Not found", { status: 404 });
  } catch (e) {
    return new Response(`<!-- error: ${String(e)} -->`, { status: 500, headers: HEADERS });
  }
});
