import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MarketplaceLayout } from "@/components/layouts/MarketplaceLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Package,
  Building2,
  MapPin,
  Phone,
  MessageSquare,
  Star,
  CheckCircle2,
  Shield,
  Clock,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  Share2,
  Heart,
  Truck,
  Zap,
  Award,
  Calendar,
  Globe,
  Users,
  Factory,
  Mail,
  Eye,
  ShoppingCart,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    phone: "",
    email: "",
    quantity: "",
    unit: "Pieces",
    message: "",
  });

  // Fetch product - try both slug and id
  const { data: product, isLoading: productLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      // First try to find by slug
      let { data, error } = await supabase
        .from("products")
        .select(`
          *,
          seller_profiles(
            id, business_name, city, state, logo_url, banner_url,
            verification_status, trust_score, response_rate, 
            avg_response_time, description, established_year,
            business_type, employee_count, annual_turnover, address, website
          ),
          categories(id, name, slug)
        `)
        .eq("slug", id)
        .maybeSingle();
      
      // If not found by slug, try by id
      if (!data && id) {
        const result = await supabase
          .from("products")
          .select(`
            *,
            seller_profiles(
              id, business_name, city, state, logo_url, banner_url,
              verification_status, trust_score, response_rate, 
              avg_response_time, description, established_year,
              business_type, employee_count, annual_turnover, address, website
            ),
            categories(id, name, slug)
          `)
          .eq("id", id)
          .maybeSingle();
        data = result.data;
        error = result.error;
      }
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch related products
  const { data: relatedProducts } = useQuery({
    queryKey: ["related-products", product?.category_id, product?.id],
    queryFn: async () => {
      if (!product?.category_id) return [];
      const { data } = await supabase
        .from("products")
        .select(`
          *,
          seller_profiles(id, business_name, city, verification_status)
        `)
        .eq("category_id", product.category_id)
        .eq("is_active", true)
        .neq("id", product.id)
        .limit(8);
      return data || [];
    },
    enabled: !!product?.category_id,
  });

  // Get current user
  const { data: currentUser } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      return { ...user, profile };
    },
  });

  // Increment view count
  useEffect(() => {
    if (product?.id) {
      supabase
        .from("products")
        .update({ view_count: (product.view_count || 0) + 1 })
        .eq("id", product.id)
        .then(() => {});
    }
  }, [product?.id]);

  // Submit enquiry
  const submitEnquiry = useMutation({
    mutationFn: async () => {
      if (!product) throw new Error("Product not found");
      
      // Allow enquiry even without login for guests
      const buyerId = currentUser?.id;
      
      if (!buyerId) {
        throw new Error("Please login to send enquiry");
      }
      
      const { error } = await supabase.from("leads").insert({
        buyer_id: buyerId,
        seller_id: product.seller_profiles?.id,
        product_id: product.id,
        message: `Name: ${enquiryForm.name}\nPhone: ${enquiryForm.phone}\nEmail: ${enquiryForm.email}\nQuantity: ${enquiryForm.quantity} ${enquiryForm.unit}\n\n${enquiryForm.message}`,
        quantity: parseInt(enquiryForm.quantity) || null,
        quantity_unit: enquiryForm.unit,
        status: "new",
      });
      if (error) throw error;

      // Increment enquiry count
      await supabase
        .from("products")
        .update({ enquiry_count: (product.enquiry_count || 0) + 1 })
        .eq("id", product.id);
    },
    onSuccess: () => {
      toast({ title: "Enquiry sent successfully!", description: "The seller will contact you soon." });
      setEnquiryOpen(false);
      setEnquiryForm({ name: "", phone: "", email: "", quantity: "", unit: "Pieces", message: "" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Pre-fill enquiry form with user data
  useEffect(() => {
    if (currentUser?.profile) {
      setEnquiryForm((prev) => ({
        ...prev,
        name: currentUser.profile?.full_name || "",
        email: currentUser.email || "",
        phone: currentUser.profile?.phone || "",
      }));
    }
  }, [currentUser]);

  const images = (product?.images as string[]) || [];
  const specifications = product?.specifications as Record<string, string> || {};

  if (productLoading) {
    return (
      <MarketplaceLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="aspect-square bg-muted rounded-xl" />
              <div className="space-y-4">
                <div className="h-6 bg-muted rounded w-2/3" />
                <div className="h-4 bg-muted rounded w-1/2" />
                <div className="h-20 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </MarketplaceLayout>
    );
  }

  if (!product) {
    return (
      <MarketplaceLayout>
        <div className="container mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
          <p className="text-muted-foreground mb-4">The product you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link to="/search">Browse Products</Link>
          </Button>
        </div>
      </MarketplaceLayout>
    );
  }

  const seller = product.seller_profiles;

  return (
    <MarketplaceLayout>
      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="text-sm mb-6">
          <ol className="flex items-center gap-2 text-muted-foreground">
            <li><Link to="/" className="hover:text-foreground">Home</Link></li>
            <li>/</li>
            {product.categories && (
              <>
                <li>
                  <Link to={`/category/${product.categories.slug}`} className="hover:text-foreground">
                    {product.categories.name}
                  </Link>
                </li>
                <li>/</li>
              </>
            )}
            <li className="text-foreground truncate">{product.name}</li>
          </ol>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-muted rounded-xl overflow-hidden border">
              {images.length > 0 ? (
                <img
                  src={images[currentImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-32 w-32 text-muted-foreground/30" />
                </div>
              )}
              
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/80 backdrop-blur rounded-full flex items-center justify-center hover:bg-card transition-colors shadow-lg"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/80 backdrop-blur rounded-full flex items-center justify-center hover:bg-card transition-colors shadow-lg"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.is_featured && (
                  <Badge className="bg-accent text-accent-foreground">
                    <Star className="h-3 w-3 mr-1" /> Featured
                  </Badge>
                )}
                {seller?.verification_status === "verified" && (
                  <Badge className="bg-trust text-trust-foreground">
                    <Shield className="h-3 w-3 mr-1" /> Verified Seller
                  </Badge>
                )}
              </div>

              {/* Actions */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <Button size="icon" variant="secondary" className="h-9 w-9 rounded-full">
                  <Heart className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="secondary" className="h-9 w-9 rounded-full">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImageIndex(i)}
                    className={`w-20 h-20 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                      i === currentImageIndex ? "border-primary" : "border-transparent hover:border-muted-foreground/30"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product.categories && (
                  <Badge variant="outline">{product.categories.name}</Badge>
                )}
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {product.view_count || 0} views
                </Badge>
              </div>
              
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">{product.name}</h1>
              
              {/* Price */}
              {(product.price_min || product.price_max) && (
                <div className="flex items-baseline gap-2 mb-4">
                  <div className="flex items-center text-3xl font-bold text-primary">
                    <IndianRupee className="h-7 w-7" />
                    {product.price_min?.toLocaleString()}
                    {product.price_max && product.price_max !== product.price_min && (
                      <span> - {product.price_max.toLocaleString()}</span>
                    )}
                  </div>
                  <span className="text-muted-foreground">/ {product.price_unit || "Piece"}</span>
                </div>
              )}

              {/* MOQ & Quick Stats */}
              <div className="flex flex-wrap gap-3 mb-6">
                {product.min_order_quantity && (
                  <div className="px-4 py-2 bg-primary/10 rounded-lg border border-primary/20">
                    <span className="text-sm text-muted-foreground">Min. Order:</span>
                    <span className="ml-2 font-semibold text-primary">{product.min_order_quantity} {product.moq_unit || "Pieces"}</span>
                  </div>
                )}
                <div className="px-4 py-2 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">Enquiries:</span>
                  <span className="ml-2 font-semibold">{product.enquiry_count || 0}</span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 py-4 border-y border-border">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{seller?.avg_response_time || 24}h avg response</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  <span>Pan India Delivery</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-trust" />
                  <span>{seller?.response_rate || 0}% response rate</span>
                </div>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Package className="h-4 w-4" /> Product Description
                </h3>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Specifications */}
            {Object.keys(specifications).length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4" /> Specifications
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 px-3 bg-muted rounded-lg text-sm">
                      <span className="text-muted-foreground">{key}</span>
                      <span className="font-medium text-foreground">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag: string, i: number) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Dialog open={enquiryOpen} onOpenChange={setEnquiryOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="flex-1 gradient-accent hover:opacity-90 text-lg h-14">
                    <MessageSquare className="h-5 w-5 mr-2" />
                    Send Enquiry
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Send Enquiry for {product.name}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div className="p-3 bg-muted rounded-lg flex items-center gap-3">
                      {images.length > 0 ? (
                        <img src={images[0]} alt="" className="w-12 h-12 object-cover rounded" />
                      ) : (
                        <div className="w-12 h-12 bg-background rounded flex items-center justify-center">
                          <Package className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-sm line-clamp-1">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{seller?.business_name}</p>
                      </div>
                    </div>

                    <div className="grid gap-4">
                      <div>
                        <Label>Your Name *</Label>
                        <Input
                          value={enquiryForm.name}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                          placeholder="Enter your name"
                        />
                      </div>
                      <div>
                        <Label>Phone Number *</Label>
                        <Input
                          value={enquiryForm.phone}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                          placeholder="Enter phone number"
                        />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={enquiryForm.email}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                          placeholder="Enter email"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label>Quantity *</Label>
                          <Input
                            type="number"
                            value={enquiryForm.quantity}
                            onChange={(e) => setEnquiryForm({ ...enquiryForm, quantity: e.target.value })}
                            placeholder="Enter quantity"
                          />
                        </div>
                        <div>
                          <Label>Unit</Label>
                          <Input
                            value={enquiryForm.unit}
                            onChange={(e) => setEnquiryForm({ ...enquiryForm, unit: e.target.value })}
                            placeholder="Pieces"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Message</Label>
                        <Textarea
                          value={enquiryForm.message}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                          placeholder="Describe your requirement, specifications, delivery location, etc."
                          rows={3}
                        />
                      </div>
                    </div>

                    <Button
                      className="w-full gradient-accent"
                      size="lg"
                      onClick={() => submitEnquiry.mutate()}
                      disabled={submitEnquiry.isPending || !enquiryForm.name || !enquiryForm.phone || !enquiryForm.quantity}
                    >
                      {submitEnquiry.isPending ? "Sending..." : "Submit Enquiry"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              {seller && (
                <Button size="lg" variant="outline" asChild className="flex-1 h-14">
                  <Link to={`/seller/${seller.id}`}>
                    <Building2 className="h-5 w-5 mr-2" />
                    View Seller Profile
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Seller Info Card */}
        {seller && (
          <Card className="mb-12">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" /> Seller Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0 border">
                    {seller.logo_url ? (
                      <img src={seller.logo_url} alt={seller.business_name} className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="h-10 w-10 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{seller.business_name}</h3>
                      {seller.verification_status === "verified" && (
                        <CheckCircle2 className="h-5 w-5 text-trust" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                      <MapPin className="h-4 w-4" />
                      {seller.city}, {seller.state}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {seller.business_type && (
                        <Badge variant="outline">{seller.business_type}</Badge>
                      )}
                      {seller.established_year && (
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> Est. {seller.established_year}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <Separator orientation="vertical" className="hidden md:block" />

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-primary">{seller.trust_score || 0}%</div>
                    <div className="text-xs text-muted-foreground">Trust Score</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-primary">{seller.response_rate || 0}%</div>
                    <div className="text-xs text-muted-foreground">Response Rate</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-primary">{seller.avg_response_time || 24}h</div>
                    <div className="text-xs text-muted-foreground">Avg Response</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-primary">{seller.employee_count || "N/A"}</div>
                    <div className="text-xs text-muted-foreground">Employees</div>
                  </div>
                </div>
              </div>

              {seller.description && (
                <p className="mt-4 text-sm text-muted-foreground">{seller.description}</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <section>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Package className="h-5 w-5" /> Related Products
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {relatedProducts.map((relatedProduct: any) => (
                <Link key={relatedProduct.id} to={`/product/${relatedProduct.slug}`}>
                  <Card className="h-full group overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-square relative overflow-hidden bg-muted">
                      {relatedProduct.images && (relatedProduct.images as any[]).length > 0 ? (
                        <img
                          src={(relatedProduct.images as any[])[0]}
                          alt={relatedProduct.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-12 w-12 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-medium text-sm line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                        {relatedProduct.name}
                      </h3>
                      {(relatedProduct.price_min || relatedProduct.price_max) && (
                        <div className="flex items-center gap-1 text-sm font-semibold text-primary">
                          <IndianRupee className="h-3 w-3" />
                          {relatedProduct.price_min?.toLocaleString()}
                          {relatedProduct.price_max && ` - ${relatedProduct.price_max.toLocaleString()}`}
                        </div>
                      )}
                      {relatedProduct.seller_profiles && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          {relatedProduct.seller_profiles.verification_status === "verified" && (
                            <CheckCircle2 className="h-3 w-3 text-trust" />
                          )}
                          {relatedProduct.seller_profiles.business_name}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </MarketplaceLayout>
  );
}
