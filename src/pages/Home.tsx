import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MarketplaceLayout } from "@/components/layouts/MarketplaceLayout";
import { AiDiscoveryBar } from "@/components/AiDiscoveryBar";
import { UrgencyBadgeStack } from "@/lib/urgencyBadges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Helmet } from "react-helmet-async";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  ArrowRight,
  Shield,
  TrendingUp,
  Users,
  Package,
  Star,
  CheckCircle2,
  Phone,
  MessageSquare,
  Zap,
  Award,
  Globe,
  IndianRupee,
  Building2,
  Factory,
  Truck,
  HeartHandshake,
  ChevronRight,
} from "lucide-react";

export default function Home() {
  const [categories, setCategories] = useState<any[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [topSellers, setTopSellers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState({ sellers: 0, products: 0, buyers: 0, categories: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // Fetch all active categories (parents + subs)
    const { data: cats } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order");
    setCategories(cats || []);

    // Fetch featured products
    const { data: products } = await supabase
      .from("products")
      .select(`
        *,
        seller_profiles(id, business_name, city, verification_status, logo_url, slug)
      `)
      .eq("is_active", true)
      .eq("is_featured", true)
      .limit(8);
    setFeaturedProducts(products || []);

    // Fetch recently listed products
    const { data: recent } = await supabase
      .from("products")
      .select(`
        *,
        seller_profiles(id, business_name, city, verification_status, logo_url, slug)
      `)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(4);
    setRecentProducts(recent || []);

    // Fetch top sellers
    const { data: sellers } = await supabase
      .from("seller_profiles")
      .select("*")
      .eq("status", "approved")
      .order("trust_score", { ascending: false })
      .limit(6);
    setTopSellers(sellers || []);

    // Fetch stats
    const [{ count: sellerCount }, { count: productCount }, { count: buyerCount }, { count: catCount }] = await Promise.all([
      supabase.from("seller_profiles").select("*", { count: "exact", head: true }).eq("status", "approved"),
      supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("requirements").select("*", { count: "exact", head: true }),
      supabase.from("categories").select("*", { count: "exact", head: true }).eq("is_active", true),
    ]);
    setStats({
      sellers: sellerCount || 0,
      products: productCount || 0,
      buyers: buyerCount || 0,
      categories: catCount || 0,
    });
  };


  const popularSearches = [
    "Industrial Machinery",
    "Textile Products",
    "Electronics",
    "Chemicals",
    "Construction Materials",
    "Food Products",
    "Packaging",
    "Auto Parts",
  ];

  const categoryIcons: Record<string, React.ReactNode> = {
    default: <Package className="h-8 w-8" />,
  };

  return (

    <>
  <Helmet>

    <title>
      Upcurv Trade | India's Trusted B2B Marketplace for Manufacturers & Suppliers
    </title>

    <meta
      name="description"
      content="Connect with verified manufacturers, suppliers, wholesalers and exporters across India. Discover products, post RFQs, receive competitive quotes and grow your business with Upcurv Trade."
    />

    <meta
      name="keywords"
      content="B2B Marketplace India, Manufacturers, Suppliers, Wholesalers, Exporters, Industrial Products, RFQ, Upcurv Trade"
    />

    <link
      rel="canonical"
      href="https://upcurvtrade.upcurv.in/"
    />

    <meta
      property="og:title"
      content="Upcurv Trade | India's Trusted B2B Marketplace"
    />

    <meta
      property="og:description"
      content="Connect with verified manufacturers and suppliers across India."
    />

    <meta
      property="og:url"
      content="https://upcurvtrade.upcurv.in/"
    />

    <meta
      property="og:image"
      content="https://upcurvtrade.upcurv.in/og-image.png"
    />

    <meta
      name="twitter:card"
      content="summary_large_image"
    />

    <meta
      name="twitter:title"
      content="Upcurv Trade | India's Trusted B2B Marketplace"
    />

    <meta
      name="twitter:description"
      content="India's Trusted B2B Marketplace connecting buyers and suppliers."
    />

    <meta
      name="twitter:image"
      content="https://upcurvtrade.upcurv.in/og-image.png"
    />

  </Helmet>


    <MarketplaceLayout showSearch={false}>
      {/* Hero Section */}
      <section className="relative gradient-hero text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-accent/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-info/10 rounded-full blur-3xl animate-pulse-slow" />
        
        <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-accent text-accent-foreground px-4 py-2 text-sm font-semibold animate-fade-in">
              Trusted by Growing Businesses Across India
            </Badge>
            
            <h1
  className="text-4xl md:text-6xl font-bold mb-6 leading-tight animate-fade-in"
  style={{ animationDelay: "0.1s" }}
>
  India's Trusted
  <span className="text-gradient"> B2B Marketplace</span>
  <br />
  for Manufacturers & Suppliers
</h1>
            
            <p
  className="text-lg md:text-xl opacity-90 mb-8 max-w-3xl mx-auto animate-fade-in"
  style={{ animationDelay: "0.2s" }}
>
  Discover verified manufacturers, wholesalers, exporters and suppliers across
  India. Compare products, post RFQs, receive competitive quotes and grow your
  business with Upcurv Trade.
</p>

            {/* Search Bar */}
            <form className="max-w-3xl mx-auto mb-8 animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <div className="flex flex-col sm:flex-row gap-2 bg-card rounded-xl p-2 shadow-xl shadow-glow">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search products, manufacturers, suppliers or businesses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 h-14 border-0 bg-transparent text-foreground text-lg focus-visible:ring-0"
                  />
                </div>
                <Button asChild size="lg" className="h-14 px-8 text-lg font-semibold gradient-accent hover:opacity-90 transition-opacity">
                  <Link to={`/search?q=${encodeURIComponent(searchQuery)}`}>
                    <Search className="h-5 w-5 mr-2" />
                    Search
                  </Link>
                </Button>
              </div>
            </form>

            {/* Popular Searches */}
            <div className="flex flex-wrap justify-center gap-2 mb-10 animate-fade-in" style={{ animationDelay: "0.4s" }}>
              <span className="text-sm opacity-70">Popular:</span>
              {popularSearches.slice(0, 5).map((term) => (
                <Link
                  key={term}
                  to={`/search?q=${encodeURIComponent(term)}`}
                  className="text-sm px-3 py-1 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
                >
                  {term}
                </Link>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 animate-fade-in" style={{ animationDelay: "0.5s" }}>
              <Button size="lg" variant="secondary" asChild className="shadow-lg hover:shadow-xl transition-all">
                <Link to="/seller/onboarding" className="gap-2">
                  <Building2 className="h-5 w-5" />
                  Register Your Business Free
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="bg-transparent border-2 border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link to="/post-requirement" className="gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Post Your Requirement
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="bg-card/10 backdrop-blur-sm border-t border-primary-foreground/10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-trust" />
                <span>100% Verified Suppliers</span>
              </div>
              <div className="flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-success" />
                <span>Best Price Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-info" />
                <span>Pan India Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-accent" />
                <span>Secure Payments</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-card border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              { label: "Verified Sellers", value: stats.sellers || "500+", icon: Building2, color: "text-primary" },
              { label: "Products Listed", value: stats.products || "10,000+", icon: Package, color: "text-accent" },
              { label: "Requirements Posted", value: stats.buyers, icon: Users, color: "text-trust" },
              { label: "Categories", value: stats.categories || "100+", icon: Factory, color: "text-info" },
            ].map((stat, i) => (
              <div key={i} className="text-center animate-count-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <stat.icon className={`h-10 w-10 mx-auto mb-3 ${stat.color}`} />
                <div className="text-3xl md:text-4xl font-bold text-foreground mb-1">
                  {typeof stat.value === "number" ? stat.value.toLocaleString() : stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Buyer Discovery */}
      <AiDiscoveryBar />

      {/* Recently Listed Products */}
      {recentProducts.length > 0 && (
        <section className="py-16 bg-background border-b">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Recently Listed Products</h2>
                <p className="text-muted-foreground">Fresh listings from verified suppliers</p>
              </div>
              <Button variant="outline" asChild className="hidden md:flex">
                <Link to="/search" className="gap-2">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {recentProducts.map((product) => (
                <Card key={product.id} className="card-hover overflow-hidden border-2 hover:border-primary/20 relative">
                  <Link to={`/product/${product.slug || product.id}`}>
                    <div className="aspect-[4/3] bg-muted flex items-center justify-center overflow-hidden relative">
                      {product.images && (product.images as string[])[0] ? (
                        <img
                          src={(product.images as string[])[0]}
                          alt={product.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <Package className="h-12 w-12 text-muted-foreground" />
                      )}
                      <div className="absolute top-2 left-2">
                        <UrgencyBadgeStack product={product} count={1} size="xs" />
                      </div>
                    </div>
                  </Link>
                  <CardContent className="p-4 space-y-2">
                    <Link
                      to={`/product/${product.slug || product.id}`}
                      className="font-semibold hover:text-primary transition-colors line-clamp-2 min-h-[2.5rem] block"
                    >
                      {product.name}
                    </Link>
                    {product.seller_profiles?.city && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{product.seller_profiles.city}</span>
                      </div>
                    )}
                    {product.price_min && (
                      <div className="font-bold text-primary flex items-center">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {product.price_min.toLocaleString()}
                        {product.price_max ? ` - ${product.price_max.toLocaleString()}` : ""}
                      </div>
                    )}
                    {product.seller_profiles && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1 pt-1 border-t">
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{product.seller_profiles.business_name}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories Section — compact square tiles */}
      <section className="py-12 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-1">Explore Products by Category</h2>
              <p className="text-sm text-muted-foreground">Tap a category to explore subcategories & products</p>
            </div>
            <Button variant="outline" asChild className="hidden md:flex">
              <Link to="/categories" className="gap-2">View All <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 md:gap-4">
            {categories
              .filter((c) => c.level === 1)
              .sort((a, b) => (a.display_order ?? 999) - (b.display_order ?? 999))
              .slice(0, 16)
              .map((cat) => (
                <Link key={cat.id} to={`/category/${cat.slug}`} className="group text-center">
                  <div className="aspect-square rounded-xl overflow-hidden border-2 bg-card group-hover:border-primary/40 group-hover:shadow-md transition-all flex items-center justify-center">
                    {cat.image_url ? (
                      <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                    ) : (
                      <Package className="h-8 w-8 md:h-10 md:w-10 text-primary/60" />
                    )}
                  </div>
                  <p className="text-xs md:text-sm font-medium mt-2 line-clamp-2 group-hover:text-primary">{cat.name}</p>
                </Link>
              ))}
          </div>

          <div className="text-center mt-8 md:hidden">
            <Button variant="outline" asChild>
              <Link to="/categories" className="gap-2">View All Categories <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>


      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center mb-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-5 w-5 text-accent" />
                  <Badge variant="secondary" className="bg-accent/10 text-accent">Featured</Badge>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold">Featured Products</h2>
              </div>
              <Button variant="outline" asChild className="hidden md:flex">
                <Link to="/search?featured=true" className="gap-2">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product) => (
                <Card key={product.id} className="card-hover h-full group overflow-hidden">
                  <Link to={`/product/${product.slug || product.id}`} className="block">
                    <div className="aspect-square relative overflow-hidden bg-muted">
                      {product.images && (product.images as any[]).length > 0 ? (
                        <img
                          src={(product.images as any[])[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-16 w-16 text-muted-foreground/30" />
                        </div>
                      )}
                      <div className="absolute top-2 left-2">
                        <UrgencyBadgeStack product={product} count={1} size="xs" />
                      </div>
                    </div>
                  </Link>
                  <CardContent className="p-4">
                    <Link to={`/product/${product.slug || product.id}`} className="block">
                      <h3 className="font-semibold text-foreground line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    {product.seller_profiles?.city && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{product.seller_profiles.city}</span>
                      </div>
                    )}
                      {(product.price_min || product.price_max) && (
                        <div className="flex items-center gap-1 text-lg font-bold text-primary mb-2">
                          <IndianRupee className="h-4 w-4" />
                          {product.price_min?.toLocaleString()}
                          {product.price_max && ` - ${product.price_max.toLocaleString()}`}
                          <span className="text-xs font-normal text-muted-foreground">/{product.price_unit || "Piece"}</span>
                        </div>
                      )}
                      {product.seller_profiles && (
                        <Link
                          to={`/seller-profile/${product.seller_profiles.slug || product.seller_profiles.id}`}
                          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"
                        >
                          {product.seller_profiles.verification_status === "verified" && (
                            <CheckCircle2 className="h-3 w-3 text-trust" />
                          )}
                          <span className="truncate">{product.seller_profiles.business_name}</span>
                          {product.seller_profiles.city && <span>• {product.seller_profiles.city}</span>}
                        </Link>
                      )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Top Sellers */}
      {topSellers.length > 0 && (
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center mb-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Award className="h-5 w-5 text-premium" />
                  <Badge variant="secondary" className="bg-premium/10 text-premium">Top Rated</Badge>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold">Top Verified Sellers</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {topSellers.map((seller) => (
                <Link key={seller.id} to={`/seller-profile/${seller.slug || seller.id}`}>
                  <Card className="card-hover h-full group">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                          {seller.logo_url ? (
                            <img src={seller.logo_url} alt={seller.business_name} className="w-full h-full object-cover" />
                          ) : (
                            <Building2 className="h-8 w-8 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                              {seller.business_name}
                            </h3>
                            {seller.verification_status === "verified" && (
                              <CheckCircle2 className="h-4 w-4 text-trust shrink-0" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {seller.city}, {seller.state}
                          </p>
                          {seller.business_type && (
                            <Badge variant="outline" className="text-xs">
                              {seller.business_type}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-premium text-premium" />
                          <span className="text-sm font-medium">{seller.trust_score || 0}% Trust Score</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {seller.response_rate || 0}% Response Rate
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start sourcing quality products from verified suppliers in 3 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "1",
                title: "Search & Discover",
                description: "Browse thousands of products or post your requirement to get quotes from multiple suppliers",
                icon: Search,
                color: "bg-primary text-primary-foreground",
              },
              {
                step: "2",
                title: "Compare & Connect",
                description: "Compare prices, check seller ratings, and connect directly with verified suppliers",
                icon: Users,
                color: "bg-accent text-accent-foreground",
              },
              {
                step: "3",
                title: "Order & Grow",
                description: "Place orders, track deliveries, and build long-term business relationships",
                icon: TrendingUp,
                color: "bg-trust text-trust-foreground",
              },
            ].map((item, i) => (
              <div key={i} className="text-center relative">
                <div className={`w-16 h-16 ${item.color} rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg`}>
                  <item.icon className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.description}</p>
                {i < 2 && (
                  <ChevronRight className="hidden md:block absolute top-8 -right-4 h-8 w-8 text-muted-foreground/30" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Why Businesses Choose Us</h2>
            <p className="text-muted-foreground">Trusted by thousands of businesses across India</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: "100% Verified Suppliers",
                description: "All sellers undergo strict verification including GST, PAN, and business documents",
                color: "text-trust",
                bgColor: "bg-trust/10",
              },
              {
                icon: IndianRupee,
                title: "Best Price Guarantee",
                description: "Compare quotes from multiple suppliers and get the best deals for your business",
                color: "text-success",
                bgColor: "bg-success/10",
              },
              {
                icon: Phone,
                title: "Direct Communication",
                description: "Connect directly with sellers via call, WhatsApp, or messaging - no middlemen",
                color: "text-primary",
                bgColor: "bg-primary/10",
              },
              {
                icon: Zap,
                title: "Quick Response",
                description: "Most suppliers respond within 24 hours. Get quotes fast, decide faster",
                color: "text-accent",
                bgColor: "bg-accent/10",
              },
              {
                icon: Globe,
                title: "Pan India Network",
                description: "Access suppliers from every state. Local or national sourcing made easy",
                color: "text-info",
                bgColor: "bg-info/10",
              },
              {
                icon: HeartHandshake,
                title: "Secure Transactions",
                description: "Protected payments and dispute resolution for peace of mind",
                color: "text-premium",
                bgColor: "bg-premium/10",
              },
            ].map((feature, i) => (
              <Card key={i} className="card-hover border-2 hover:border-primary/20">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 ${feature.bgColor} rounded-xl flex items-center justify-center mb-4`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Start Buying & Selling Across India
            </h2>
            <p className="text-xl opacity-90 mb-8">
              Join thousands of businesses already trading on India's fastest growing B2B marketplace
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" variant="secondary" asChild className="shadow-lg text-lg px-8">
                <Link to="/auth?mode=signup" className="gap-2">
                  Get Started Free
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-2 border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
                asChild
              >
                <Link to="/seller/onboarding">Become a Seller</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm opacity-70">
              No credit card required • Free to list products • Pay only for leads
            </p>
          </div>
        </div>
      </section>
    </MarketplaceLayout>
    </>
  );
}