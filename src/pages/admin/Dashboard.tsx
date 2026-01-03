import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SellerImageUpload } from "@/components/SellerImageUpload";
import { 
  Users, 
  Building2, 
  Package, 
  FileText, 
  TrendingUp, 
  Eye,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Calendar,
  User,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const AdminDashboard = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [productFilter, setProductFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [users, sellers, products, leads, requirements] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("seller_profiles").select("*", { count: "exact", head: true }),
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("leads").select("*", { count: "exact", head: true }),
        supabase.from("requirements").select("*", { count: "exact", head: true }),
      ]);
      return {
        users: users.count || 0,
        sellers: sellers.count || 0,
        products: products.count || 0,
        leads: leads.count || 0,
        requirements: requirements.count || 0,
      };
    },
  });

  const { data: pendingSellers } = useQuery({
    queryKey: ["pending-sellers"],
    queryFn: async () => {
      const { data } = await supabase
        .from("seller_profiles")
        .select("*, profiles!seller_profiles_user_id_fkey(full_name, email, phone)")
        .eq("status", "pending" as const)
        .order("created_at", { ascending: false })
        .limit(10);
      return data || [];
    },
  });

  const { data: recentLeads } = useQuery({
    queryKey: ["recent-leads-admin"],
    queryFn: async () => {
      const { data } = await supabase
        .from("leads")
        .select("*, seller_profiles(business_name), products(name), profiles!leads_buyer_id_fkey(full_name, email)")
        .order("created_at", { ascending: false })
        .limit(10);
      return data || [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .order("name");
      return data || [];
    },
  });

  const { data: allProducts } = useQuery({
    queryKey: ["admin-products", categoryFilter],
    queryFn: async () => {
      let query = supabase
        .from("products")
        .select("*, seller_profiles(business_name), categories(name)")
        .order("created_at", { ascending: false })
        .limit(100);

      if (categoryFilter !== "all") {
        query = query.eq("category_id", categoryFilter);
      }

      const { data } = await query;
      return data || [];
    },
  });

  // Fetch product visitors when a product is selected
  const { data: productVisitors } = useQuery({
    queryKey: ["product-visitors", selectedProduct?.id],
    queryFn: async () => {
      if (!selectedProduct) return [];
      const { data } = await supabase
        .from("product_views")
        .select("*, profiles(full_name, email, phone)")
        .eq("product_id", selectedProduct.id)
        .order("created_at", { ascending: false })
        .limit(50);
      return data || [];
    },
    enabled: !!selectedProduct,
  });

  // Approve/Reject seller mutation
  const updateSellerStatus = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: "approved" | "rejected" | "pending" | "suspended"; reason?: string }) => {
      const { error } = await supabase
        .from("seller_profiles")
        .update({ 
          status, 
          rejection_reason: reason || null,
          approved_at: status === "approved" ? new Date().toISOString() : null,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, { status }) => {
      toast({ title: `Seller ${status}!` });
      queryClient.invalidateQueries({ queryKey: ["pending-sellers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const filteredProducts = allProducts?.filter((p) =>
    searchQuery
      ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.seller_profiles?.business_name?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.users || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-accent/10 to-accent/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Sellers</CardTitle>
              <Building2 className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.sellers || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-info/10 to-info/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Products</CardTitle>
              <Package className="h-4 w-4 text-info" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.products || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-success/10 to-success/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Leads</CardTitle>
              <TrendingUp className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.leads || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-premium/10 to-premium/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Requirements</CardTitle>
              <FileText className="h-4 w-4 text-premium" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.requirements || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="products">Products & Visitors</TabsTrigger>
            <TabsTrigger value="sellers">Seller Approvals</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pending Sellers */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Pending Seller Approvals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {pendingSellers?.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">No pending approvals</p>
                  ) : (
                    <div className="space-y-4">
                      {pendingSellers?.slice(0, 5).map((seller: any) => (
                        <div key={seller.id} className="flex justify-between items-center border-b pb-4 last:border-0">
                          <div>
                            <h4 className="font-medium">{seller.business_name}</h4>
                            <p className="text-sm text-muted-foreground">{seller.profiles?.email}</p>
                            <p className="text-xs text-muted-foreground">{seller.city}, {seller.state}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => updateSellerStatus.mutate({ id: seller.id, status: "approved" })}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => updateSellerStatus.mutate({ id: seller.id, status: "rejected", reason: "Does not meet requirements" })}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Leads */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Recent Leads
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentLeads?.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">No leads yet</p>
                  ) : (
                    <div className="space-y-4">
                      {recentLeads?.map((lead: any) => (
                        <div key={lead.id} className="flex justify-between items-start border-b pb-4 last:border-0">
                          <div>
                            <h4 className="font-medium">{lead.profiles?.full_name || "Anonymous"}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              Product: {lead.products?.name || "N/A"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Seller: {lead.seller_profiles?.business_name}
                            </p>
                          </div>
                          <Badge>{lead.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="products" className="space-y-4">
            {/* Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-full md:w-64">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Products Grid */}
            <div className="grid gap-4">
              {filteredProducts?.map((product: any) => (
                <Card 
                  key={product.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedProduct(product)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                        {product.images && (product.images as any[]).length > 0 ? (
                          <img 
                            src={(product.images as any[])[0]} 
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{product.name}</h4>
                        <p className="text-sm text-muted-foreground">{product.seller_profiles?.business_name}</p>
                        <p className="text-xs text-muted-foreground">{product.categories?.name}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-primary font-medium">
                          <Eye className="h-4 w-4" />
                          {product.view_count || 0} views
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {product.enquiry_count || 0} enquiries
                        </p>
                      </div>
                      <Button size="sm" variant="outline">
                        View Visitors
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="sellers" className="space-y-4">
            {pendingSellers?.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle2 className="h-12 w-12 mx-auto text-success mb-4" />
                  <p className="text-muted-foreground">All sellers have been reviewed!</p>
                </CardContent>
              </Card>
            ) : (
              pendingSellers?.map((seller: any) => (
                <Card key={seller.id}>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                            {seller.logo_url ? (
                              <img src={seller.logo_url} alt="" className="w-full h-full rounded-lg object-cover" />
                            ) : (
                              <Building2 className="h-8 w-8 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold">{seller.business_name}</h3>
                            <p className="text-sm text-muted-foreground">{seller.business_type}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>{seller.profiles?.full_name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{seller.city}, {seller.state}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>Est. {seller.established_year || "N/A"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span>{seller.employee_count || "N/A"} employees</span>
                          </div>
                        </div>

                        {seller.gst_number && (
                          <p className="text-sm mt-3">
                            <span className="text-muted-foreground">GST:</span> {seller.gst_number}
                          </p>
                        )}
                      </div>

                      <div className="flex md:flex-col gap-2">
                        <Button 
                          className="flex-1"
                          onClick={() => updateSellerStatus.mutate({ id: seller.id, status: "approved" })}
                          disabled={updateSellerStatus.isPending}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button 
                          variant="destructive"
                          className="flex-1"
                          onClick={() => updateSellerStatus.mutate({ id: seller.id, status: "rejected", reason: "Does not meet requirements" })}
                          disabled={updateSellerStatus.isPending}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Product Visitors Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Visitors for: {selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary">{selectedProduct?.view_count || 0}</div>
                <div className="text-xs text-muted-foreground">Total Views</div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-success">{selectedProduct?.enquiry_count || 0}</div>
                <div className="text-xs text-muted-foreground">Enquiries</div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-accent">
                  {productVisitors?.filter((v: any) => v.user_id).length || 0}
                </div>
                <div className="text-xs text-muted-foreground">Logged In Visitors</div>
              </div>
            </div>

            {productVisitors && productVisitors.length > 0 ? (
              <div className="space-y-2">
                <h4 className="font-medium">Recent Visitors</h4>
                {productVisitors.map((visitor: any) => (
                  <div key={visitor.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        {visitor.profiles ? (
                          <>
                            <p className="font-medium text-sm">{visitor.profiles.full_name}</p>
                            <p className="text-xs text-muted-foreground">{visitor.profiles.email}</p>
                            {visitor.profiles.phone && (
                              <p className="text-xs text-muted-foreground">{visitor.profiles.phone}</p>
                            )}
                          </>
                        ) : (
                          <p className="text-sm text-muted-foreground">Anonymous Visitor</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right text-sm">
                      <p className="text-muted-foreground">
                        {new Date(visitor.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {visitor.view_duration || 0}s duration
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No visitor data available</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminDashboard;