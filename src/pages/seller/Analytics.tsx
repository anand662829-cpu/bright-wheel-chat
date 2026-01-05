import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductVisitors } from "@/components/ProductVisitors";
import { TrendingUp, Eye, Users, Star, Package } from "lucide-react";

const SellerAnalytics = () => {
  const { data: sellerProfile } = useQuery({
    queryKey: ["seller-profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data } = await supabase
        .from("seller_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["seller-products-analytics"],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("seller_id", sellerProfile.id);
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  const { data: leads } = useQuery({
    queryKey: ["seller-leads-analytics"],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("leads")
        .select("*")
        .eq("seller_id", sellerProfile.id);
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  const totalViews = products?.reduce((sum, p) => sum + (p.view_count || 0), 0) || 0;
  const totalEnquiries = products?.reduce((sum, p) => sum + (p.enquiry_count || 0), 0) || 0;
  const conversionRate = leads?.length ? 
    ((leads.filter(l => l.status === "converted").length / leads.length) * 100).toFixed(1) : 0;

  return (
    <DashboardLayout role="seller">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">Track your performance and insights</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalViews}</div>
              <p className="text-xs text-muted-foreground">Product page views</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Enquiries</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalEnquiries}</div>
              <p className="text-xs text-muted-foreground">From all products</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{conversionRate}%</div>
              <p className="text-xs text-muted-foreground">Leads to conversions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Trust Score</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sellerProfile?.trust_score || 0}%</div>
              <p className="text-xs text-muted-foreground">Based on performance</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Products by Views</CardTitle>
            </CardHeader>
            <CardContent>
              {products?.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No products yet</p>
              ) : (
                <div className="space-y-4">
                  {products
                    ?.sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
                    .slice(0, 5)
                    .map((product) => (
                      <div key={product.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{product.name}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{product.view_count || 0} views</span>
                          <span>{product.enquiry_count || 0} enquiries</span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lead Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {leads?.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No leads yet</p>
              ) : (
                <div className="space-y-4">
                  {["new", "contacted", "interested", "converted", "lost"].map((status) => {
                    const count = leads?.filter(l => l.status === status).length || 0;
                    const percentage = leads?.length ? ((count / leads.length) * 100).toFixed(0) : 0;
                    return (
                      <div key={status}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="capitalize">{status}</span>
                          <span>{count} ({percentage}%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Response Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {sellerProfile?.response_rate || 0}%
                </div>
                <p className="text-sm text-muted-foreground">Response Rate</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {sellerProfile?.avg_response_time || "N/A"}
                </div>
                <p className="text-sm text-muted-foreground">Avg Response Time (hrs)</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {sellerProfile?.total_leads || 0}
                </div>
                <p className="text-sm text-muted-foreground">Total Leads</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {sellerProfile?.converted_leads || 0}
                </div>
                <p className="text-sm text-muted-foreground">Converted Leads</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Product Visitors Section */}
        {sellerProfile && (
          <ProductVisitors sellerId={sellerProfile.id} />
        )}
      </div>
    </DashboardLayout>
  );
};

export default SellerAnalytics;
