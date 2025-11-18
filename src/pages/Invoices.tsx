import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Search, FileText, Download, Send, DollarSign } from "lucide-react";
import { format } from "date-fns";

const Invoices = () => {
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select(`
          *,
          customers (name, phone),
          job_cards (
            vehicles (vehicle_number, brand, model)
          )
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const filteredInvoices = invoices?.filter(inv =>
    inv.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
    inv.customers?.name.toLowerCase().includes(search.toLowerCase())
  );

  const statusColors: Record<string, string> = {
    paid: "bg-green-500",
    unpaid: "bg-red-500",
    partial: "bg-yellow-500"
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">Invoices</h1>
            <p className="text-muted-foreground">Manage billing and payments</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by invoice number or customer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading invoices...</div>
            ) : filteredInvoices?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No invoices found</div>
            ) : (
              <div className="space-y-4">
                {filteredInvoices?.map((invoice) => (
                  <Card key={invoice.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-primary" />
                            <div>
                              <p className="font-bold text-lg">{invoice.invoice_number}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(invoice.created_at), "MMM dd, yyyy HH:mm")}
                              </p>
                            </div>
                            <Badge className={`${statusColors[invoice.payment_status || "unpaid"]} text-white ml-2 capitalize`}>
                              {invoice.payment_status || "unpaid"}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Customer</p>
                              <p className="font-medium">{invoice.customers?.name}</p>
                              <p className="text-xs text-muted-foreground">{invoice.customers?.phone}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Vehicle</p>
                              <p className="font-medium">{invoice.job_cards?.vehicles?.vehicle_number}</p>
                              <p className="text-xs text-muted-foreground">
                                {invoice.job_cards?.vehicles?.brand} {invoice.job_cards?.vehicles?.model}
                              </p>
                            </div>
                          </div>
                          <div className="border-t pt-3">
                            <div className="grid grid-cols-4 gap-2 text-sm">
                              <div>
                                <p className="text-muted-foreground">Subtotal</p>
                                <p className="font-medium">₹{Number(invoice.subtotal).toFixed(2)}</p>
                              </div>
                              {invoice.discount && Number(invoice.discount) > 0 && (
                                <div>
                                  <p className="text-muted-foreground">Discount</p>
                                  <p className="font-medium text-green-600">-₹{Number(invoice.discount).toFixed(2)}</p>
                                </div>
                              )}
                              {invoice.tax_amount && Number(invoice.tax_amount) > 0 && (
                                <div>
                                  <p className="text-muted-foreground">Tax</p>
                                  <p className="font-medium">₹{Number(invoice.tax_amount).toFixed(2)}</p>
                                </div>
                              )}
                              <div>
                                <p className="text-muted-foreground">Total</p>
                                <p className="font-bold text-lg text-primary">₹{Number(invoice.total_amount).toFixed(2)}</p>
                              </div>
                            </div>
                          </div>
                          {invoice.payment_method && (
                            <p className="text-xs text-muted-foreground">
                              Payment: <span className="capitalize">{invoice.payment_method}</span>
                              {invoice.paid_at && ` on ${format(new Date(invoice.paid_at), "MMM dd, yyyy")}`}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 ml-4">
                          <Button size="sm" variant="outline" className="gap-1">
                            <Download className="h-3 w-3" />
                            PDF
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1">
                            <Send className="h-3 w-3" />
                            WhatsApp
                          </Button>
                          {invoice.payment_status !== "paid" && (
                            <Button size="sm" className="gap-1">
                              <DollarSign className="h-3 w-3" />
                              Record Payment
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Invoices;
