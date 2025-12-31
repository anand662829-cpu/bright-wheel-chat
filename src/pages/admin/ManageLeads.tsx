import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { Search } from "lucide-react";

const ManageLeads = () => {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: leads, isLoading } = useQuery({
    queryKey: ["admin-leads", statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("leads")
        .select(`
          *,
          buyer:profiles!leads_buyer_id_fkey(full_name, email),
          seller_profiles(business_name),
          products(name)
        `)
        .order("created_at", { ascending: false });
      
      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter as "new" | "contacted" | "interested" | "converted" | "lost" | "expired");
      }
      
      const { data } = await query.limit(100);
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

  const { data: stats } = useQuery({
    queryKey: ["lead-stats"],
    queryFn: async () => {
      const { data } = await supabase.from("leads").select("status");
      const counts: Record<string, number> = {};
      data?.forEach(lead => {
        const status = lead.status || "new";
        counts[status] = (counts[status] || 0) + 1;
      });
      return counts;
    },
  });

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Manage Leads</h1>
          <p className="text-muted-foreground">Monitor all platform leads and enquiries</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {["new", "contacted", "interested", "converted", "lost", "expired"].map((status) => (
            <Card key={status} className="cursor-pointer" onClick={() => setStatusFilter(status)}>
              <CardContent className="pt-4">
                <div className="text-2xl font-bold">{stats?.[status] || 0}</div>
                <p className="text-sm text-muted-foreground capitalize">{status}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <div className="flex gap-4">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="interested">Interested</SelectItem>
                  <SelectItem value="converted">Converted</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads?.map((lead: any) => (
                    <TableRow key={lead.id}>
                      <TableCell className="text-sm">
                        {new Date(lead.created_at || "").toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{lead.buyer?.full_name || "N/A"}</div>
                          <div className="text-sm text-muted-foreground">{lead.buyer?.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>{lead.seller_profiles?.business_name}</TableCell>
                      <TableCell>{lead.products?.name || "N/A"}</TableCell>
                      <TableCell className="max-w-xs truncate">{lead.message || "-"}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[lead.status || "new"]}>{lead.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ManageLeads;
