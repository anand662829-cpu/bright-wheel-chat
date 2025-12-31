import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Users, Heart, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const BuyerDashboard = () => {
  const { data: requirements } = useQuery({
    queryKey: ["buyer-requirements"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("requirements")
        .select("*")
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);
      return data || [];
    },
  });

  const { data: leads } = useQuery({
    queryKey: ["buyer-leads"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("leads")
        .select("*, seller_profiles(business_name)")
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);
      return data || [];
    },
  });

  const { data: savedSuppliers } = useQuery({
    queryKey: ["saved-suppliers-count"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return 0;
      const { count } = await supabase
        .from("saved_suppliers")
        .select("*", { count: "exact", head: true })
        .eq("buyer_id", user.id);
      return count || 0;
    },
  });

  return (
    <DashboardLayout role="buyer">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Buyer Dashboard</h1>
          <p className="text-muted-foreground">Manage your requirements and leads</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">My Requirements</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{requirements?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Leads</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{leads?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Saved Suppliers</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{savedSuppliers || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Responses</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              {requirements?.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No requirements posted yet</p>
                  <Button asChild>
                    <Link to="/buyer/requirements">Post Requirement</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {requirements?.map((req) => (
                    <div key={req.id} className="border-b pb-4 last:border-0">
                      <h4 className="font-medium">{req.title}</h4>
                      <p className="text-sm text-muted-foreground">{req.status}</p>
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
              {leads?.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No leads yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {leads?.map((lead) => (
                    <div key={lead.id} className="border-b pb-4 last:border-0">
                      <h4 className="font-medium">{lead.seller_profiles?.business_name}</h4>
                      <p className="text-sm text-muted-foreground">{lead.status}</p>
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

export default BuyerDashboard;
