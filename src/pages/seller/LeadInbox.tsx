import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Phone, MessageSquare, Package, Filter, Search, Calendar, LayoutList, LayoutGrid, PanelsTopLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LeadInbox = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [productFilter, setProductFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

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
          products(id, name, images)
        `)
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  // Get unique products for filter
  const uniqueProducts = leads?.reduce((acc: any[], lead: any) => {
    if (lead.products && !acc.find(p => p.id === lead.products.id)) {
      acc.push(lead.products);
    }
    return acc;
  }, []) || [];

  // Filter leads
  const filteredLeads = leads?.filter((lead: any) => {
    const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
    const matchesProduct = productFilter === "all" || lead.product_id === productFilter;
    const matchesSearch = !searchQuery || 
      lead.buyer?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.buyer?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.guest_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.guest_phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.products?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesProduct && matchesSearch;
  }) || [];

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
    new: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    contacted: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    interested: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    converted: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    lost: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    expired: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  };

  const statuses = ["new", "contacted", "interested", "converted", "lost"];

  return (
    <DashboardLayout role="seller">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Lead Inbox</h1>
          <p className="text-muted-foreground">Manage and respond to buyer enquiries</p>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or product..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={productFilter} onValueChange={setProductFilter}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <Package className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by product" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  {uniqueProducts.map((product: any) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {statuses.map((status) => {
            const count = leads?.filter((l: any) => l.status === status).length || 0;
            return (
              <Card key={status} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter(status)}>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-xs text-muted-foreground capitalize">{status}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Tabs defaultValue="list" className="w-full">
          <TabsList>
            <TabsTrigger value="list"><LayoutList className="h-4 w-4 mr-2" />List View</TabsTrigger>
            <TabsTrigger value="grid"><PanelsTopLeft className="h-4 w-4 mr-2" />Grid View</TabsTrigger>
            <TabsTrigger value="kanban"><LayoutGrid className="h-4 w-4 mr-2" />Kanban Board</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="mt-4">
            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : filteredLeads.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {leads?.length === 0 ? "No leads yet. Add products to start receiving enquiries!" : "No leads match your filters."}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredLeads.map((lead: any) => (
                  <Card key={lead.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row gap-4">
                        {lead.products && (
                          <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden shrink-0">
                            {lead.products.images && (lead.products.images as string[])[0] ? (
                              <img src={(lead.products.images as string[])[0]} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="h-8 w-8 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold">{lead.buyer?.full_name || lead.guest_name || "Public Buyer"}</h3>
                                <Badge className={statusColors[lead.status || "new"]}>{lead.status}</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{lead.buyer?.email || lead.guest_phone}</p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {new Date(lead.created_at || "").toLocaleDateString()}
                            </div>
                          </div>
                          {lead.products && (
                            <div className="flex items-center gap-2 mb-2">
                              <Package className="h-4 w-4 text-primary" />
                              <span className="text-sm font-medium text-primary">{lead.products.name}</span>
                            </div>
                          )}
                          {lead.message && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{lead.message}</p>}
                          {lead.quantity && (
                            <Badge variant="outline" className="mb-3">Quantity: {lead.quantity} {lead.quantity_unit}</Badge>
                          )}
                          <div className="flex flex-wrap gap-2 items-center">
                            {(lead.buyer?.phone || lead.guest_phone) && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={`tel:${lead.buyer?.phone || lead.guest_phone}`}>
                                  <Phone className="h-4 w-4 mr-2" /> {lead.buyer?.phone || lead.guest_phone}
                                </a>
                              </Button>
                            )}
                            <Select value={lead.status || "new"} onValueChange={(value) => updateStatus.mutate({ id: lead.id, status: value })}>
                              <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {statuses.map((status) => (
                                  <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="grid" className="mt-4">
            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : filteredLeads.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {leads?.length === 0 ? "No leads yet. Add products to start receiving enquiries!" : "No leads match your filters."}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredLeads.map((lead: any) => (
                  <Card key={lead.id} className="hover:shadow-md transition-shadow overflow-hidden">
                    {lead.products && (
                      <div className="aspect-[16/9] bg-muted overflow-hidden">
                        {lead.products.images && (lead.products.images as string[])[0] ? (
                          <img src={(lead.products.images as string[])[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="h-10 w-10 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    )}
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold truncate">{lead.buyer?.full_name || lead.guest_name || "Public Buyer"}</h3>
                          <p className="text-sm text-muted-foreground truncate">{lead.buyer?.email || lead.guest_phone || "No phone"}</p>
                        </div>
                        <Badge className={statusColors[lead.status || "new"]}>{lead.status}</Badge>
                      </div>
                      {lead.products?.name && (
                        <div className="flex items-center gap-2 text-sm text-primary font-medium">
                          <Package className="h-4 w-4" />
                          <span className="line-clamp-1">{lead.products.name}</span>
                        </div>
                      )}
                      {lead.message && <p className="text-sm text-muted-foreground line-clamp-3">{lead.message}</p>}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(lead.created_at || "").toLocaleDateString()}
                      </div>
                      <div className="flex gap-2">
                        {(lead.buyer?.phone || lead.guest_phone) && (
                          <Button size="sm" variant="outline" asChild className="flex-1">
                            <a href={`tel:${lead.buyer?.phone || lead.guest_phone}`}>
                              <Phone className="h-4 w-4 mr-2" /> Call
                            </a>
                          </Button>
                        )}
                        <Select value={lead.status || "new"} onValueChange={(value) => updateStatus.mutate({ id: lead.id, status: value })}>
                          <SelectTrigger className="h-9 flex-1"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {statuses.map((status) => (
                              <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="kanban" className="mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 overflow-x-auto">
              {statuses.map((status) => {
                const columnLeads = (leads || []).filter((l: any) => l.status === status);
                return (
                  <div key={status} className="bg-muted/40 rounded-lg p-3 min-h-[300px]">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-sm capitalize">{status}</h3>
                      <Badge variant="secondary" className="text-xs">{columnLeads.length}</Badge>
                    </div>
                    <div className="space-y-2">
                      {columnLeads.map((lead: any) => (
                        <Card key={lead.id} className="p-3 hover:shadow-md transition-shadow">
                          <p className="font-medium text-sm line-clamp-1">{lead.buyer?.full_name || lead.guest_name || "Public Buyer"}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">{lead.guest_phone || lead.buyer?.phone || "No phone"}</p>
                          {lead.products?.name && (
                            <div className="flex items-center gap-1 mt-2">
                              <Package className="h-3 w-3 text-primary" />
                              <span className="text-xs text-primary line-clamp-1">{lead.products.name}</span>
                            </div>
                          )}
                          <div className="mt-3">
                            <Select value={lead.status || "new"} onValueChange={(value) => updateStatus.mutate({ id: lead.id, status: value })}>
                              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {statuses.map((s) => (
                                  <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </Card>
                      ))}
                      {columnLeads.length === 0 && (
                        <p className="text-xs text-muted-foreground text-center py-6">No leads</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default LeadInbox;
