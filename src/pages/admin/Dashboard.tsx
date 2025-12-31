import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building2, Package, FileText, TrendingUp, CreditCard } from "lucide-react";

const AdminDashboard = () => {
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
        .select("*, profiles!seller_profiles_user_id_fkey(full_name, email)")
        .eq("status", "pending" as const)
        .order("created_at", { ascending: false })
        .limit(5);
      return data || [];
    },
  });

  const { data: recentLeads } = useQuery({
    queryKey: ["recent-leads-admin"],
    queryFn: async () => {
      const { data } = await supabase
        .from("leads")
        .select("*, seller_profiles(business_name)")
        .order("created_at", { ascending: false })
        .limit(5);
      return data || [];
    },
  });

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.users || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Sellers</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.sellers || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.products || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Leads</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.leads || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Requirements</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.requirements || 0}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Seller Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingSellers?.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No pending approvals</p>
              ) : (
                <div className="space-y-4">
                  {pendingSellers?.map((seller: any) => (
                    <div key={seller.id} className="flex justify-between items-center border-b pb-4 last:border-0">
                      <div>
                        <h4 className="font-medium">{seller.business_name}</h4>
                        <p className="text-sm text-muted-foreground">{seller.profiles?.email}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(seller.created_at || "").toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Leads</CardTitle>
            </CardHeader>
            <CardContent>
              {recentLeads?.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No leads yet</p>
              ) : (
                <div className="space-y-4">
                  {recentLeads?.map((lead) => (
                    <div key={lead.id} className="flex justify-between items-center border-b pb-4 last:border-0">
                      <div>
                        <h4 className="font-medium">{lead.seller_profiles?.business_name}</h4>
                        <p className="text-sm text-muted-foreground">{lead.status}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(lead.created_at || "").toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
