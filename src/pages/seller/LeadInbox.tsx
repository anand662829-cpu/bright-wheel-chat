import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, MessageSquare, User, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LeadInbox = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  const { data: leads, isLoading } = useQuery({
    queryKey: ["seller-leads"],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("leads")
        .select(`
          *,
          buyer:profiles!leads_buyer_id_fkey(full_name, email, phone),
          products(name)
        `)
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("leads")
        .update({ status: status as "new" | "contacted" | "interested" | "converted" | "lost" | "expired" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-leads"] });
      toast({ title: "Lead status updated" });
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

  const statuses = ["new", "contacted", "interested", "converted", "lost"];

  return (
    <DashboardLayout role="seller">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Lead Inbox</h1>
          <p className="text-muted-foreground">Manage and respond to buyer enquiries</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading...</div>
        ) : leads?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">No leads yet. Add products to start receiving enquiries!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {leads?.map((lead: any) => (
              <Card key={lead.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{lead.buyer?.full_name || "Unknown Buyer"}</CardTitle>
                        <p className="text-sm text-muted-foreground">{lead.buyer?.email}</p>
                      </div>
                    </div>
                    <Badge className={statusColors[lead.status || "new"]}>{lead.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {lead.products && (
                    <div className="flex items-center gap-2 mb-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{lead.products.name}</span>
                    </div>
                  )}
                  {lead.message && <p className="text-sm mb-4">{lead.message}</p>}
                  {lead.quantity && (
                    <p className="text-sm text-muted-foreground mb-4">
                      Quantity: {lead.quantity} {lead.quantity_unit}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 items-center">
                    {lead.buyer?.phone && (
                      <Button size="sm" variant="outline">
                        <Phone className="h-4 w-4 mr-2" /> {lead.buyer.phone}
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <MessageSquare className="h-4 w-4 mr-2" /> Send Message
                    </Button>
                    <Select
                      value={lead.status || "new"}
                      onValueChange={(value) => updateStatus.mutate({ id: lead.id, status: value })}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    Received: {new Date(lead.created_at || "").toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default LeadInbox;
