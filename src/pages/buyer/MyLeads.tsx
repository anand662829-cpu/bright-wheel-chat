import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Phone, MessageSquare, Building2 } from "lucide-react";
import { Link } from "react-router-dom";

const MyLeads = () => {
  const { data: leads, isLoading } = useQuery({
    queryKey: ["buyer-leads"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("leads")
        .select(`
          *,
          seller_profiles(id, business_name, city, state, logo_url),
          products(id, name, slug)
        `)
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-800",
    contacted: "bg-yellow-100 text-yellow-800",
    interested: "bg-green-100 text-green-800",
    converted: "bg-purple-100 text-purple-800",
    lost: "bg-gray-100 text-gray-800",
    expired: "bg-red-100 text-red-800",
  };

  return (
    <DashboardLayout role="buyer">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Leads</h1>
          <p className="text-muted-foreground">Track your enquiries and supplier responses</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading...</div>
        ) : leads?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">No leads yet. Start by searching for products!</p>
              <Button asChild>
                <Link to="/search">Browse Products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {leads?.map((lead) => (
              <Card key={lead.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                        {lead.seller_profiles?.logo_url ? (
                          <img
                            src={lead.seller_profiles.logo_url}
                            alt={lead.seller_profiles.business_name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <Building2 className="h-6 w-6 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          <Link
                            to={`/seller/${lead.seller_profiles?.id}`}
                            className="hover:text-primary"
                          >
                            {lead.seller_profiles?.business_name}
                          </Link>
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {lead.seller_profiles?.city}, {lead.seller_profiles?.state}
                        </p>
                      </div>
                    </div>
                    <Badge className={statusColors[lead.status || "new"]}>{lead.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {lead.products && (
                    <p className="text-sm mb-2">
                      Product: <Link to={`/product/${lead.products.slug}`} className="text-primary hover:underline">{lead.products.name}</Link>
                    </p>
                  )}
                  {lead.message && <p className="text-sm text-muted-foreground mb-4">{lead.message}</p>}
                  {lead.quantity && (
                    <p className="text-sm text-muted-foreground">
                      Quantity: {lead.quantity} {lead.quantity_unit}
                    </p>
                  )}
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline">
                      <Phone className="h-4 w-4 mr-2" /> Call
                    </Button>
                    <Button size="sm" variant="outline">
                      <MessageSquare className="h-4 w-4 mr-2" /> Message
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyLeads;
