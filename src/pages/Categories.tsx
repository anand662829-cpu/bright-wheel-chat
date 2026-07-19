import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MarketplaceLayout } from "@/components/layouts/MarketplaceLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Package, ChevronRight, ShieldCheck, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from("categories").select("*").eq("is_active", true).order("display_order");
      setCategories(data || []);
    };
    fetchCategories();
  }, []);

  const parentCategories = categories
    .filter((c) => c.level === 1)
    .sort((a, b) => {
      const aChildren = categories.filter((c) => c.parent_id === a.id).length;
      const bChildren = categories.filter((c) => c.parent_id === b.id).length;
      if ((bChildren > 0 ? 1 : 0) !== (aChildren > 0 ? 1 : 0)) {
        return (bChildren > 0 ? 1 : 0) - (aChildren > 0 ? 1 : 0);
      }
      return (a.display_order ?? 999) - (b.display_order ?? 999) || a.name.localeCompare(b.name);
    });

  return (
    <MarketplaceLayout>
      <div className="bg-gradient-to-r from-primary/10 via-background to-accent/10 border-b">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-sm text-accent mb-3">
                <TrendingUp className="h-4 w-4" /> Verified supplier categories across India
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Browse Products by Category</h1>
              <p className="text-muted-foreground max-w-2xl">Explore verified suppliers, manufacturers and wholesalers across industrial, construction, textile, food, healthcare and more categories.</p>
            </div>
            <Button asChild className="gradient-accent shrink-0">
              <Link to="/post-requirement">Post Requirement</Link>
            </Button>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {parentCategories.map((cat) => {
            const subCats = categories.filter((c) => c.parent_id === cat.id);
            return (
              <Card key={cat.id} className="group overflow-hidden hover:shadow-lg transition-all border-2 hover:border-primary/20">
                <CardContent className="p-4">
                  <Link to={`/category/${cat.slug}`} className="flex items-start gap-3 mb-3">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                      <Package className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-semibold leading-tight hover:text-accent line-clamp-2">{cat.name}</h2>
                      <p className="text-xs text-muted-foreground mt-1">{subCats.length || 0} subcategories</p>
                    </div>
                  </Link>
                  {subCats.length > 0 && (
                    <ul className="grid grid-cols-1 gap-1">
                      {subCats.slice(0, 7).map((sub) => (
                        <li key={sub.id}>
                          <Link to={`/category/${sub.slug}`} className="text-sm text-muted-foreground hover:text-primary flex items-center py-1 rounded">
                            <ChevronRight className="h-3.5 w-3.5 mr-1 shrink-0" />
                            <span className="truncate">{sub.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 pt-3 border-t flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-trust" /> Verified sellers</span>
                    <Link to={`/category/${cat.slug}`} className="text-primary font-medium inline-flex items-center gap-1">View <ChevronRight className="h-3 w-3" /></Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MarketplaceLayout>
  );
}
