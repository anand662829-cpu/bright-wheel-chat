import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { MarketplaceLayout } from "@/components/layouts/MarketplaceLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, ChevronRight, MapPin } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { cityHubTitle, canonical } from "@/lib/seo/meta";

function humanCity(slug: string) {
  return slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export default function CityHubPage() {
  const { citySlug, categorySlug } = useParams<{ citySlug: string; categorySlug?: string }>();
  const cityName = humanCity(citySlug || "");
  const [category, setCategory] = useState<any>(null);
  const [sellers, setSellers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      let cat: any = null;
      if (categorySlug) {
        const { data } = await supabase.from("categories").select("*").eq("slug", categorySlug).maybeSingle();
        cat = data;
        setCategory(cat);
      }

      const { data: sellersRaw } = await supabase
        .from("seller_profiles")
        .select("id, business_name, company_name, slug, city, verification_status, logo_url, primary_category_id, trust_score, phone, whatsapp")
        .eq("status", "approved")
        .limit(200);
      const filtered = (sellersRaw || []).filter(
        (s: any) => s.city && s.city.toLowerCase().replace(/[^a-z0-9]+/g, "-") === citySlug
      );
      if (!active) return;
      setSellers(filtered);

      if (!cat) {
        // Categories present in the city
        const catIds = Array.from(new Set(filtered.map((s: any) => s.primary_category_id).filter(Boolean)));
        if (catIds.length) {
          const { data: cats } = await supabase.from("categories").select("id, name, slug").in("id", catIds);
          setCategories(cats || []);
        }
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [citySlug, categorySlug]);

  const title = category
    ? `${category.name} Manufacturers & Suppliers in ${cityName}`
    : cityHubTitle(cityName);
  const path = categorySlug ? `/city/${citySlug}/${categorySlug}` : `/city/${citySlug}`;
  const url = canonical(path);
  const desc = category
    ? `Discover verified ${category.name.toLowerCase()} manufacturers and suppliers in ${cityName} on ${SITE_NAME}. Get instant quotes, compare prices and connect via WhatsApp.`
    : `Browse verified manufacturers, wholesalers and suppliers based in ${cityName} on ${SITE_NAME}. Filter by category, check trust scores and contact suppliers directly.`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: title,
      description: desc,
      url,
      about: { "@type": "City", name: cityName, address: { "@type": "PostalAddress", addressLocality: cityName, addressCountry: "IN" } },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Cities", item: `${SITE_URL}/cities` },
          { "@type": "ListItem", position: 3, name: cityName, item: `${SITE_URL}/city/${citySlug}` },
          ...(category ? [{ "@type": "ListItem", position: 4, name: category.name, item: url }] : []),
        ],
      },
    },
  ];

  return (
    <MarketplaceLayout>
      <Helmet>
        <title>{title} | {SITE_NAME}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta name="robots" content="index,follow,max-image-preview:large" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="bg-gradient-to-r from-primary/10 via-background to-accent/10 border-b">
        <div className="container mx-auto px-4 py-6 md:py-10">
          <nav className="text-xs md:text-sm mb-3 text-muted-foreground flex items-center gap-1 flex-wrap">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to={`/city/${citySlug}`} className="hover:text-foreground">{cityName}</Link>
            {category && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-foreground font-medium">{category.name}</span>
              </>
            )}
          </nav>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            {title}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">{sellers.length} verified businesses</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 md:py-8 space-y-10">
        {!category && categories.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Categories in {cityName}</h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/city/${citySlug}/${c.slug}`}
                  className="text-sm px-3 py-1.5 rounded-full border hover:border-primary hover:text-primary transition-colors"
                >
                  {c.name} in {cityName}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-lg font-semibold mb-3">Top Businesses</h2>
          {loading ? (
            <div className="grid gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : sellers.length === 0 ? (
            <p className="text-muted-foreground text-sm">No businesses listed in {cityName} yet.</p>
          ) : (
            <div className="grid gap-3">
              {sellers.map((s) => (
                <Card key={s.id}>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="h-14 w-14 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
                      {s.logo_url ? <img src={s.logo_url} alt={s.business_name} className="w-full h-full object-cover" /> : <Building2 className="h-6 w-6 text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link to={`/seller-profile/${s.slug || s.id}`} className="font-semibold hover:text-primary block truncate">
                        {s.business_name || s.company_name}
                      </Link>
                      <div className="text-xs text-muted-foreground">{s.city}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </MarketplaceLayout>
  );
}
