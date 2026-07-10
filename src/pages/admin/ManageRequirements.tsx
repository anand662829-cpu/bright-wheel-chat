import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FileText,
  MapPin,
  Package,
  User,
  Phone,
  Mail,
  Users,
  Send,
  Clock,
} from "lucide-react";

const ManageRequirements = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<any>(null);
  const [chosenSellers, setChosenSellers] = useState<string[]>([]);

  const { data: requirements, isLoading } = useQuery({
    queryKey: ["admin-requirements"],
    queryFn: async () => {
      const { data } = await supabase
        .from("requirements")
        .select("*, categories(name)")
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const { data: matches } = useQuery({
    queryKey: ["req-matches", selected?.id],
    queryFn: async () => {
      if (!selected) return [];
      const { data, error } = await supabase.rpc("match_sellers_for_requirement", {
        p_requirement_id: selected.id,
      });
      if (error) throw error;
      return data || [];
    },
    enabled: !!selected,
  });

  const assign = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("assign_requirement_to_sellers", {
        p_requirement_id: selected.id,
        p_seller_ids: chosenSellers,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      toast({
        title: "Requirement assigned",
        description: `${data?.assigned_count ?? 0} seller(s) received this lead.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin-requirements"] });
      setSelected(null);
      setChosenSellers([]);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const statusColor = (s?: string) =>
    s === "assigned" ? "default" : s === "closed" ? "secondary" : "outline";

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Requirements</h1>
          <p className="text-muted-foreground">Buyer requirements (RFQs) and seller assignment</p>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : requirements?.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <FileText className="h-10 w-10 mx-auto mb-3 opacity-50" />
              No requirements posted yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {requirements?.map((r: any) => (
              <Card key={r.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{r.title}</h3>
                        <Badge variant={statusColor(r.status)}>{r.status || "open"}</Badge>
                        {r.urgency === "urgent" && <Badge variant="destructive">Urgent</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1">{r.description}</p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Package className="h-3 w-3" />{r.categories?.name || "Uncategorized"}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{r.city || r.location || "—"}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{r.response_count || 0} responses</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{format(new Date(r.created_at), "MMM d")}</span>
                      </div>
                    </div>
                    <Button onClick={() => { setSelected(r); setChosenSellers([]); }} className="shrink-0">
                      <Send className="h-4 w-4 mr-2" />
                      View & Assign
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) { setSelected(null); setChosenSellers([]); } }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-5">
              <p className="text-sm">{selected.description}</p>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />{selected.guest_name || "Registered buyer"}</div>
                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{selected.guest_phone || "—"}</div>
                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{selected.guest_email || "—"}</div>
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />{selected.city || selected.location || "—"}</div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Matched sellers</p>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {matches?.length === 0 && <p className="text-sm text-muted-foreground">No matched sellers found.</p>}
                  {matches?.map((m: any) => (
                    <label key={m.seller_id} className="flex items-center gap-3 p-2 rounded-lg border cursor-pointer hover:bg-muted">
                      <Checkbox
                        checked={chosenSellers.includes(m.seller_id)}
                        onCheckedChange={(c) =>
                          setChosenSellers((prev) =>
                            c ? [...prev, m.seller_id] : prev.filter((id) => id !== m.seller_id)
                          )
                        }
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{m.business_name}</p>
                        <p className="text-xs text-muted-foreground">{m.city} · {m.product_count} products</p>
                      </div>
                      <Badge variant="secondary">Score {Math.round(m.match_score)}</Badge>
                    </label>
                  ))}
                </div>
              </div>

              <Button
                className="w-full"
                disabled={chosenSellers.length === 0 || assign.isPending}
                onClick={() => assign.mutate()}
              >
                <Send className="h-4 w-4 mr-2" />
                {assign.isPending ? "Assigning…" : `Assign to ${chosenSellers.length} seller(s)`}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default ManageRequirements;
