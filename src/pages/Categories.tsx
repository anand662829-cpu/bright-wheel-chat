import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MarketplaceLayout } from "@/components/layouts/MarketplaceLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Package, ChevronRight } from "lucide-react";

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from("categories").select("*").eq("is_active", true).order("display_order");
      setCategories(data || []);
    };
    fetchCategories();
  }, []);

  const parentCategories = categories.filter((c) => c.level === 1);

  return (
    <MarketplaceLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">All Categories</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parentCategories.map((cat) => {
            const subCats = categories.filter((c) => c.parent_id === cat.id);
            return (
              <Card key={cat.id}>
                <CardContent className="p-6">
                  <Link to={`/category/${cat.slug}`} className="flex items-center gap-3 mb-4">
                    <Package className="h-6 w-6 text-accent" />
                    <h2 className="font-semibold text-lg hover:text-accent">{cat.name}</h2>
                  </Link>
                  {subCats.length > 0 && (
                    <ul className="space-y-2">
                      {subCats.slice(0, 5).map((sub) => (
                        <li key={sub.id}>
                          <Link to={`/category/${sub.slug}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center">
                            <ChevronRight className="h-4 w-4 mr-1" />{sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MarketplaceLayout>
  );
}
