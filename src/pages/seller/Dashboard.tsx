import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Users, TrendingUp, CreditCard, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";

const SellerDashboard = () => {
  const { data: sellerProfile } = useQuery({
    queryKey: ["seller-profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data } = await supabase
        .from("seller_profiles")
        .select("*, subscription_plans(name, leads_per_month)")
        .eq("user_id", user.id)
        .maybeSingle();
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["seller-products"],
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
    queryKey: ["seller-leads"],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("leads")
        .select("*")
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false })
        .limit(5);
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  const isPending = sellerProfile?.status === "pending";
  const isRejected = sellerProfile?.status === "rejected";

  return (
    <DashboardLayout role="seller">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Seller Dashboard</h1>
          <p className="text-muted-foreground">Manage your products and leads</p>
        </div>

        {isPending && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your seller account is pending approval. You'll be notified once approved.
            </AlertDescription>
          </Alert>
        )}

        {isRejected && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your seller account was rejected. Reason: {sellerProfile?.rejection_reason || "Not specified"}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sellerProfile?.total_leads || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Leads This Month</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {sellerProfile?.leads_used_this_month || 0} / {sellerProfile?.subscription_plans?.leads_per_month || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Plan</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sellerProfile?.subscription_plans?.name || "Free"}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Recent Leads</CardTitle>
              <Button asChild size="sm" variant="outline">
                <Link to="/seller/leads">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {leads?.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No leads yet</p>
              ) : (
                <div className="space-y-4">
                  {leads?.map((lead) => (
                    <div key={lead.id} className="border-b pb-4 last:border-0">
                      <div className="flex justify-between">
                        <span className="font-medium">{lead.status}</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(lead.created_at || "").toLocaleDateString()}
                        </span>
                      </div>
                      {lead.message && <p className="text-sm text-muted-foreground mt-1">{lead.message}</p>}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full">
                <Link to="/seller/products">Manage Products</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/seller/subscription">Upgrade Plan</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/seller/analytics">View Analytics</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SellerDashboard;
