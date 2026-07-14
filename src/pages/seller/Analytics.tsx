import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MetricCard, 
  ProgressBar, 
  DonutChart, 
  FunnelChart,
  DataTable 
} from "@/components/analytics/ZohoStyleChart";
import { ProductVisitors } from "@/components/ProductVisitors";
import { ProductVisitorsExport } from "@/components/ProductVisitorsExport";
import { Badge } from "@/components/ui/badge";
import { 
  Eye, 
  Users, 
  MessageSquare, 
  Shield,
  Star,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";

const SellerAnalytics = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: sellerProfile } = useQuery({
    queryKey: ["seller-profile-analytics"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data } = await supabase
        .from("seller_profiles")
        .select("*, subscription_plans(name, leads_per_month, tier)")
        .eq("user_id", user.id)
        .maybeSingle();
      return data;
    },
  });

  const { data: viewerDataEnabled } = useQuery({
    queryKey: ["viewer-data-setting"],
    queryFn: async () => {
      const { data } = await supabase
        .from("platform_settings")
        .select("value")
        .eq("key", "enable_viewer_data_for_sellers")
        .maybeSingle();
      return data?.value === true;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["seller-products-analytics", sellerProfile?.id],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("products")
        .select("*, categories(id, name)")
        .eq("seller_id", sellerProfile.id)
        .order("view_count", { ascending: false });
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  const { data: leads } = useQuery({
    queryKey: ["seller-leads-analytics", sellerProfile?.id],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("leads")
        .select("*, products(name)")
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false })
        .limit(100);
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  const { data: reviews } = useQuery({
    queryKey: ["seller-reviews-analytics", sellerProfile?.id],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!sellerProfile,
  });

  const { data: allVisitors } = useQuery({
    queryKey: ["seller-all-visitors", sellerProfile?.id],
    queryFn: async () => {
      if (!sellerProfile || !products) return [];
      const productIds = products.map((p: any) => p.id);
      if (productIds.length === 0) return [];
      
      const { data } = await supabase
        .from("product_views")
        .select(`
          *,
          profiles(full_name, email, phone)
        `)
        .in("product_id", productIds)
        .order("created_at", { ascending: false })
        .limit(500);
      
      // Get product info separately
      const visitorsWithProducts = data?.map(v => {
        const prod = products.find((p: any) => p.id === v.product_id);
        return {
          ...v,
          product: prod ? { name: prod.name, category: prod.categories } : null
        };
      }) || [];
      
      return visitorsWithProducts;
    },
    enabled: !!sellerProfile && !!products && products.length > 0,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories-analytics"],
    queryFn: async () => {
      const { data } = await supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true);
      return data || [];
    },
  });

  // Calculate stats
  const totalViews = products?.reduce((acc: number, p: any) => acc + (p.view_count || 0), 0) || 0;
  const totalEnquiries = products?.reduce((acc: number, p: any) => acc + (p.enquiry_count || 0), 0) || 0;
  const avgRating = reviews && reviews.length > 0 
    ? (reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / reviews.length).toFixed(1) 
    : "N/A";

  // Additional performance metrics
  const totalLeadsAll = leads?.length || 0;
  const convertedLeads = leads?.filter((l: any) => l.status === "converted").length || 0;
  const conversionRate = totalLeadsAll > 0 ? ((convertedLeads / totalLeadsAll) * 100).toFixed(1) : "0";
  const enquiryRate = totalViews > 0 ? ((totalEnquiries / totalViews) * 100).toFixed(1) : "0";
  const activeProducts = products?.filter((p: any) => p.is_active).length || 0;
  const responseRate = (sellerProfile as any)?.response_rate ?? 0;

  // Real month-over-month deltas from visitor + lead timestamps
  const _now = new Date();
  const _daysAgo = (n: number) => new Date(_now.getTime() - n * 864e5);
  const viewsLast30 = allVisitors?.filter((v: any) => new Date(v.created_at) >= _daysAgo(30)).length || 0;
  const viewsPrev30 = allVisitors?.filter((v: any) => {
    const d = new Date(v.created_at);
    return d >= _daysAgo(60) && d < _daysAgo(30);
  }).length || 0;
  const viewsChange = viewsPrev30 > 0 ? Math.round(((viewsLast30 - viewsPrev30) / viewsPrev30) * 100) : (viewsLast30 > 0 ? 100 : 0);
  const enqLast30 = leads?.filter((l: any) => new Date(l.created_at) >= _daysAgo(30)).length || 0;
  const enqPrev30 = leads?.filter((l: any) => {
    const d = new Date(l.created_at);
    return d >= _daysAgo(60) && d < _daysAgo(30);
  }).length || 0;
  const enquiriesChange = enqPrev30 > 0 ? Math.round(((enqLast30 - enqPrev30) / enqPrev30) * 100) : (enqLast30 > 0 ? 100 : 0);

  // Lead income engine: source breakdown + estimated lead value
  const sourceLabels: Record<string, string> = {
    public_product_enquiry: "Product Enquiry",
    intent_capture: "High Intent",
    admin_requirement_assignment: "RFQ Match",
  };
  const sourcePalette = ["hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--info))", "hsl(var(--accent))", "hsl(var(--warning))"];
  const leadsBySourceMap = (leads || []).reduce((acc: Record<string, number>, l: any) => {
    const key = l.source || "other";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const leadSourceDist = Object.entries(leadsBySourceMap).map(([k, v], i) => ({
    label: sourceLabels[k] || k.replace(/_/g, " "),
    value: v as number,
    color: sourcePalette[i % sourcePalette.length],
  }));
  const AVG_LEAD_VALUE = 250; // estimated value per qualified lead (INR)
  const estimatedIncome = totalLeadsAll * AVG_LEAD_VALUE;
  const convertedIncome = convertedLeads * AVG_LEAD_VALUE * 4;

  // Lead funnel data
  const leadsByStatus = leads?.reduce((acc: Record<string, number>, lead: any) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const totalLeadsCount = leads?.length || 1;
  const funnelSteps = [
    { label: "New Leads", value: leadsByStatus.new || 0, percentage: 100 },
    { label: "Contacted", value: leadsByStatus.contacted || 0, percentage: Math.round(((leadsByStatus.contacted || 0) / totalLeadsCount) * 100) },
    { label: "Interested", value: leadsByStatus.interested || 0, percentage: Math.round(((leadsByStatus.interested || 0) / totalLeadsCount) * 100) },
    { label: "Converted", value: leadsByStatus.converted || 0, percentage: Math.round(((leadsByStatus.converted || 0) / totalLeadsCount) * 100) },
  ];

  // Rating distribution
  const ratingDist = [5, 4, 3, 2, 1].map(rating => ({
    label: `${rating} Star`,
    value: reviews?.filter((r: any) => r.rating === rating).length || 0,
    color: rating >= 4 ? "hsl(var(--success))" : rating >= 3 ? "hsl(var(--warning))" : "hsl(var(--destructive))"
  }));

  // Trust score components (cast to any for new columns not yet in types)
  const profile = sellerProfile as any;
  const trustComponents = profile ? [
    { label: "KYC Score", value: profile.kyc_score || 0, max: 35, color: "primary" as const },
    { label: "Response Score", value: profile.response_time_score || 0, max: 25, color: "success" as const },
    { label: "Deal Success", value: profile.deal_success_score || 0, max: 20, color: "info" as const },
    { label: "Feedback Score", value: profile.feedback_score || 0, max: 20, color: "accent" as const },
  ] : [];

  // Top products table
  const topProductRows = products?.slice(0, 10).map((p: any) => ({
    name: <span className="font-medium">{p.name}</span>,
    category: <Badge variant="outline">{p.categories?.name || "N/A"}</Badge>,
    views: <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{p.view_count || 0}</span>,
    enquiries: <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{p.enquiry_count || 0}</span>,
    conversion: <span className="font-medium text-primary">
      {p.view_count > 0 ? ((p.enquiry_count || 0) / p.view_count * 100).toFixed(1) : 0}%
    </span>,
  })) || [];

  return (
    <DashboardLayout role="seller">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Analytics & Reports</h1>
            <p className="text-muted-foreground">Track your performance and visitor insights</p>
          </div>
          <Badge variant="outline" className="text-sm">
            <Calendar className="h-4 w-4 mr-1" />
            Last 30 days
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="visitors">Visitors</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                title="Total Views"
                value={totalViews.toLocaleString()}
                change={viewsChange}
                changeLabel="vs last month"
                icon={<Eye className="h-6 w-6" />}
                color="primary"
              />
              <MetricCard
                title="Total Enquiries"
                value={totalEnquiries.toLocaleString()}
                change={enquiriesChange}
                changeLabel="vs last month"
                icon={<MessageSquare className="h-6 w-6" />}
                color="success"
              />
              <MetricCard
                title="Leads This Month"
                value={sellerProfile?.leads_used_this_month || 0}
                icon={<Users className="h-6 w-6" />}
                color="info"
              />
              <MetricCard
                title="Avg Rating"
                value={avgRating}
                icon={<Star className="h-6 w-6" />}
                color="accent"
              />
            </div>

            {/* Secondary performance metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                title="Conversion Rate"
                value={`${conversionRate}%`}
                changeLabel={`${convertedLeads}/${totalLeadsAll} leads`}
                icon={<Users className="h-6 w-6" />}
                color="success"
              />
              <MetricCard
                title="Enquiry Rate"
                value={`${enquiryRate}%`}
                changeLabel="views → enquiries"
                icon={<MessageSquare className="h-6 w-6" />}
                color="info"
              />
              <MetricCard
                title="Active Products"
                value={activeProducts}
                changeLabel={`of ${products?.length || 0} total`}
                icon={<Eye className="h-6 w-6" />}
                color="primary"
              />
              <MetricCard
                title="Response Rate"
                value={`${responseRate}%`}
                icon={<Shield className="h-6 w-6" />}
                color="accent"
              />
            </div>

            {/* Trust Score & Lead Funnel */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-trust" />
                    Trust Score Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center mb-6">
                    <div className="text-5xl font-bold text-primary">{sellerProfile?.trust_score || 0}</div>
                    <p className="text-muted-foreground">out of 100</p>
                  </div>
                  {trustComponents.map((comp, i) => (
                    <ProgressBar 
                      key={i}
                      label={comp.label}
                      value={comp.value}
                      max={comp.max}
                      color={comp.color}
                    />
                  ))}
                  {(profile?.dispute_penalty ?? 0) > 0 && (
                    <div className="text-sm text-destructive flex items-center justify-between">
                      <span>Dispute Penalty</span>
                      <span>-{profile?.dispute_penalty} points</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <FunnelChart steps={funnelSteps} title="Lead Conversion Funnel" />
            </div>

            {/* Ratings & Top Products */}
            <div className="grid md:grid-cols-2 gap-6">
              <DonutChart 
                data={ratingDist}
                title="Rating Distribution"
                centerValue={avgRating}
                centerLabel="Average"
              />
              
              <DataTable
                title="Top Performing Products"
                columns={[
                  { key: "name", label: "Product", width: "35%" },
                  { key: "category", label: "Category" },
                  { key: "views", label: "Views" },
                  { key: "enquiries", label: "Enquiries" },
                  { key: "conversion", label: "Rate" },
                ]}
                rows={topProductRows}
              />
            </div>

            {/* Lead Income Engine */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                title="Total Leads Captured"
                value={totalLeadsAll.toLocaleString()}
                changeLabel="all sources"
                icon={<Users className="h-6 w-6" />}
                color="primary"
              />
              <MetricCard
                title="Est. Lead Value"
                value={`₹${estimatedIncome.toLocaleString()}`}
                changeLabel={`≈ ₹${AVG_LEAD_VALUE}/lead`}
                icon={<MessageSquare className="h-6 w-6" />}
                color="info"
              />
              <MetricCard
                title="Won Deal Value"
                value={`₹${convertedIncome.toLocaleString()}`}
                changeLabel={`${convertedLeads} converted`}
                icon={<Star className="h-6 w-6" />}
                color="success"
              />
              <MetricCard
                title="Pipeline Health"
                value={`${conversionRate}%`}
                changeLabel="lead → deal"
                icon={<Shield className="h-6 w-6" />}
                color="accent"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <DonutChart
                data={leadSourceDist.length ? leadSourceDist : [{ label: "No leads yet", value: 1, color: "hsl(var(--muted))" }]}
                title="Lead Sources"
                centerValue={totalLeadsAll}
                centerLabel="Leads"
              />
              <FunnelChart
                steps={funnelSteps}
                title="Income Conversion Path"
              />
            </div>
          </TabsContent>


          <TabsContent value="products" className="mt-6">
            <DataTable
              title="All Products Performance"
              columns={[
                { key: "name", label: "Product Name", width: "30%" },
                { key: "category", label: "Category" },
                { key: "views", label: "Views" },
                { key: "enquiries", label: "Enquiries" },
                { key: "conversion", label: "Conversion Rate" },
                { key: "status", label: "Status" },
              ]}
              rows={products?.map((p: any) => ({
                name: <span className="font-medium">{p.name}</span>,
                category: <Badge variant="outline">{p.categories?.name || "N/A"}</Badge>,
                views: <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{p.view_count || 0}</span>,
                enquiries: <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{p.enquiry_count || 0}</span>,
                conversion: <span className="font-medium text-primary">
                  {p.view_count > 0 ? ((p.enquiry_count || 0) / p.view_count * 100).toFixed(1) : 0}%
                </span>,
                status: p.is_active 
                  ? <Badge className="bg-success/20 text-success">Active</Badge>
                  : <Badge variant="secondary">Inactive</Badge>,
              })) || []}
              emptyMessage="No products found. Add your first product to see analytics."
            />
          </TabsContent>

          <TabsContent value="visitors" className="mt-6 space-y-6">
            {viewerDataEnabled ? (
              <>
                <ProductVisitorsExport 
                  visitors={allVisitors || []}
                  categories={categories || []}
                  products={products?.map((p: any) => ({ id: p.id, name: p.name, category_id: p.category_id })) || []}
                />
                
                <DataTable
                  title="Recent Visitors"
                  columns={[
                    { key: "date", label: "Date & Time" },
                    { key: "product", label: "Product" },
                    { key: "visitor", label: "Visitor" },
                    { key: "email", label: "Email" },
                    { key: "duration", label: "Duration" },
                    { key: "type", label: "Type" },
                  ]}
                  rows={allVisitors?.slice(0, 50).map((v: any) => ({
                    date: format(new Date(v.created_at), "MMM d, HH:mm"),
                    product: v.product?.name || "N/A",
                    visitor: v.profiles?.full_name || "Anonymous",
                    email: v.profiles?.email || "-",
                    duration: v.view_duration ? `${v.view_duration}s` : "< 1s",
                    type: v.user_id 
                      ? <Badge className="bg-success/20 text-success">Registered</Badge>
                      : <Badge variant="secondary">Anonymous</Badge>,
                  })) || []}
                />
              </>
            ) : (
              <Card>
                <CardContent className="py-16 text-center">
                  <Eye className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Visitor Data Not Available</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Detailed visitor data is currently disabled by the platform administrator. 
                    Contact support for more information.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default SellerAnalytics;
