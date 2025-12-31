import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const MyRequirements = () => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category_id: "",
    quantity: "",
    quantity_unit: "",
    budget_min: "",
    budget_max: "",
    location: "",
    delivery_timeline: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requirements, isLoading } = useQuery({
    queryKey: ["my-requirements"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("requirements")
        .select("*, categories(name)")
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("name");
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const { error } = await supabase.from("requirements").insert({
        buyer_id: user.id,
        title: data.title,
        description: data.description,
        category_id: data.category_id || null,
        quantity: data.quantity ? parseInt(data.quantity) : null,
        quantity_unit: data.quantity_unit || null,
        budget_min: data.budget_min ? parseFloat(data.budget_min) : null,
        budget_max: data.budget_max ? parseFloat(data.budget_max) : null,
        location: data.location || null,
        delivery_timeline: data.delivery_timeline || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-requirements"] });
      setOpen(false);
      setFormData({
        title: "",
        description: "",
        category_id: "",
        quantity: "",
        quantity_unit: "",
        budget_min: "",
        budget_max: "",
        location: "",
        delivery_timeline: "",
      });
      toast({ title: "Requirement posted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to post requirement", variant: "destructive" });
    },
  });

  const statusColors: Record<string, string> = {
    open: "bg-green-100 text-green-800",
    in_progress: "bg-blue-100 text-blue-800",
    fulfilled: "bg-purple-100 text-purple-800",
    closed: "bg-gray-100 text-gray-800",
    expired: "bg-red-100 text-red-800",
  };

  return (
    <DashboardLayout role="buyer">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Requirements</h1>
            <p className="text-muted-foreground">Post and manage your buying requirements</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Post Requirement</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Post New Requirement</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Requirement Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
                <Textarea
                  placeholder="Describe your requirement in detail..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="number"
                    placeholder="Quantity"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                  <Input
                    placeholder="Unit (e.g., Pieces, Kg)"
                    value={formData.quantity_unit}
                    onChange={(e) => setFormData({ ...formData, quantity_unit: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="number"
                    placeholder="Min Budget (₹)"
                    value={formData.budget_min}
                    onChange={(e) => setFormData({ ...formData, budget_min: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Max Budget (₹)"
                    value={formData.budget_max}
                    onChange={(e) => setFormData({ ...formData, budget_max: e.target.value })}
                  />
                </div>
                <Input
                  placeholder="Delivery Location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
                <Input
                  placeholder="Delivery Timeline (e.g., 2 weeks)"
                  value={formData.delivery_timeline}
                  onChange={(e) => setFormData({ ...formData, delivery_timeline: e.target.value })}
                />
                <Button
                  className="w-full"
                  onClick={() => createMutation.mutate(formData)}
                  disabled={!formData.title || !formData.description || createMutation.isPending}
                >
                  {createMutation.isPending ? "Posting..." : "Post Requirement"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Loading...</div>
        ) : requirements?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">No requirements posted yet</p>
              <Button onClick={() => setOpen(true)}>Post Your First Requirement</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {requirements?.map((req) => (
              <Card key={req.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{req.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{req.categories?.name}</p>
                    </div>
                    <Badge className={statusColors[req.status || "open"]}>{req.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">{req.description}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    {req.quantity && <span>Qty: {req.quantity} {req.quantity_unit}</span>}
                    {req.budget_min && <span>Budget: ₹{req.budget_min} - ₹{req.budget_max}</span>}
                    {req.location && <span>Location: {req.location}</span>}
                    <span>Responses: {req.response_count || 0}</span>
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

export default MyRequirements;
