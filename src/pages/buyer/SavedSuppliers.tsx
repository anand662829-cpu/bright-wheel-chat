import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Star, Trash2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const SavedSuppliers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: savedSuppliers, isLoading } = useQuery({
    queryKey: ["saved-suppliers"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("saved_suppliers")
        .select(`
          *,
          seller_profiles(id, business_name, city, state, logo_url, trust_score, response_rate)
        `)
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("saved_suppliers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-suppliers"] });
      toast({ title: "Supplier removed from saved list" });
    },
  });

  return (
    <DashboardLayout role="buyer">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Saved Suppliers</h1>
          <p className="text-muted-foreground">Your shortlisted suppliers for quick access</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading...</div>
        ) : savedSuppliers?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">No saved suppliers yet</p>
              <Button asChild>
                <Link to="/search">Browse Suppliers</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savedSuppliers?.map((saved) => (
              <Card key={saved.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                      {saved.seller_profiles?.logo_url ? (
                        <img
                          src={saved.seller_profiles.logo_url}
                          alt={saved.seller_profiles.business_name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <Building2 className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{saved.seller_profiles?.business_name}</h3>
                      <div className="flex items-center text-sm text-muted-foreground mt-1">
                        <MapPin className="h-3 w-3 mr-1" />
                        {saved.seller_profiles?.city}, {saved.seller_profiles?.state}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <span className="flex items-center">
                          <Star className="h-3 w-3 mr-1 text-yellow-500" />
                          {saved.seller_profiles?.trust_score || 0}%
                        </span>
                        <span>{saved.seller_profiles?.response_rate || 0}% response</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button asChild size="sm" className="flex-1">
                      <Link to={`/seller/${saved.seller_profiles?.id}`}>
                        <ExternalLink className="h-4 w-4 mr-2" /> View
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeMutation.mutate(saved.id)}
                    >
                      <Trash2 className="h-4 w-4" />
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

export default SavedSuppliers;
