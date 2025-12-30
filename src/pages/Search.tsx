import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MarketplaceLayout } from "@/components/layouts/MarketplaceLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search as SearchIcon, MapPin, Building2, Shield } from "lucide-react";

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [query, selectedCategory]);

  const fetchCategories = async () => {
    const { data } = await supabase.from("categories").select("*").eq("is_active", true).order("name");
    setCategories(data || []);
  };

  const fetchProducts = async () => {
    setLoading(true);
    let q = supabase.from("products").select(`*, seller_profiles(*), categories(*)`).eq("is_active", true);
    if (query) q = q.ilike("name", `%${query}%`);
    if (selectedCategory !== "all") q = q.eq("category_id", selectedCategory);
    const { data } = await q.limit(50);
    setProducts(data || []);
    setLoading(false);
  };

  return (
    <MarketplaceLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Filters Sidebar */}
          <aside className="w-full md:w-64 shrink-0">
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Filters</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Results */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">
                {query ? `Results for "${query}"` : "All Products"}
              </h1>
              <span className="text-muted-foreground">{products.length} products</span>
            </div>

            {loading ? (
              <div className="text-center py-12"><p>Loading...</p></div>
            ) : products.length === 0 ? (
              <Card><CardContent className="p-12 text-center">
                <p className="text-muted-foreground mb-4">No products found</p>
                <Button asChild><Link to="/buyer/requirements">Post a Requirement</Link></Button>
              </CardContent></Card>
            ) : (
              <div className="grid gap-4">
                {products.map((product) => (
                  <Card key={product.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center shrink-0">
                          <Building2 className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link to={`/product/${product.id}`} className="font-semibold hover:text-accent">
                            {product.name}
                          </Link>
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{product.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            {product.price_min && (
                              <span className="font-medium">₹{product.price_min} - ₹{product.price_max}</span>
                            )}
                            <span className="text-muted-foreground">MOQ: {product.min_order_quantity} {product.moq_unit}</span>
                          </div>
                          {product.seller_profiles && (
                            <div className="flex items-center gap-2 mt-2">
                              <Link to={`/seller/${product.seller_profiles.id}`} className="text-sm text-accent hover:underline">
                                {product.seller_profiles.business_name}
                              </Link>
                              {product.seller_profiles.verification_status === "verified" && (
                                <Badge variant="secondary" className="text-xs"><Shield className="h-3 w-3 mr-1" />Verified</Badge>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="shrink-0">
                          <Button size="sm" asChild><Link to={`/product/${product.id}`}>View Details</Link></Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MarketplaceLayout>
  );
}
