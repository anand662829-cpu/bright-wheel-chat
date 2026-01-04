import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Building2, Save, Upload, X, Camera, Globe, MapPin, Phone, Mail, Calendar, Users, BadgeIndianRupee, FileText } from "lucide-react";

const EditProfile = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    business_name: "",
    business_type: "",
    description: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    website: "",
    gst_number: "",
    pan_number: "",
    employee_count: "",
    annual_turnover: "",
    established_year: "",
    logo_url: "",
    banner_url: "",
  });

  const { data: sellerProfile, isLoading } = useQuery({
    queryKey: ["seller-profile-edit"],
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

  useEffect(() => {
    if (sellerProfile) {
      setFormData({
        business_name: sellerProfile.business_name || "",
        business_type: sellerProfile.business_type || "",
        description: sellerProfile.description || "",
        address: sellerProfile.address || "",
        city: sellerProfile.city || "",
        state: sellerProfile.state || "",
        pincode: sellerProfile.pincode || "",
        country: sellerProfile.country || "India",
        website: sellerProfile.website || "",
        gst_number: sellerProfile.gst_number || "",
        pan_number: sellerProfile.pan_number || "",
        employee_count: sellerProfile.employee_count || "",
        annual_turnover: sellerProfile.annual_turnover || "",
        established_year: sellerProfile.established_year?.toString() || "",
        logo_url: sellerProfile.logo_url || "",
        banner_url: sellerProfile.banner_url || "",
      });
    }
  }, [sellerProfile]);

  const updateProfile = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!sellerProfile) throw new Error("No profile found");
      const { error } = await supabase
        .from("seller_profiles")
        .update({
          business_name: data.business_name,
          business_type: data.business_type,
          description: data.description,
          address: data.address,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          country: data.country,
          website: data.website,
          gst_number: data.gst_number || null,
          pan_number: data.pan_number || null,
          employee_count: data.employee_count || null,
          annual_turnover: data.annual_turnover || null,
          established_year: data.established_year ? parseInt(data.established_year) : null,
          logo_url: data.logo_url || null,
          banner_url: data.banner_url || null,
        })
        .eq("id", sellerProfile.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-profile-edit"] });
      toast({ title: "Profile updated successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error updating profile", description: error.message, variant: "destructive" });
    },
  });

  const handleImageUpload = async (file: File, type: "logo" | "banner") => {
    if (!sellerProfile) return;
    setUploading(true);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${sellerProfile.id}/${type}-${Date.now()}.${fileExt}`;

      const { error: uploadError, data } = await supabase.storage
        .from("seller-assets")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("seller-assets")
        .getPublicUrl(fileName);

      if (type === "logo") {
        setFormData({ ...formData, logo_url: publicUrl });
      } else {
        setFormData({ ...formData, banner_url: publicUrl });
      }

      toast({ title: `${type === "logo" ? "Logo" : "Banner"} uploaded!` });
    } catch (error: any) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const businessTypes = [
    "Manufacturer",
    "Wholesaler",
    "Distributor",
    "Retailer",
    "Service Provider",
    "Exporter",
    "Importer",
    "Trading Company",
  ];

  const employeeCounts = ["1-10", "11-50", "51-200", "201-500", "500+"];
  
  const turnovers = [
    "Below ₹10 Lakh",
    "₹10 Lakh - ₹50 Lakh",
    "₹50 Lakh - ₹1 Crore",
    "₹1 Crore - ₹5 Crore",
    "₹5 Crore - ₹25 Crore",
    "₹25 Crore - ₹100 Crore",
    "Above ₹100 Crore",
  ];

  const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Delhi", "Chandigarh", "Puducherry",
  ];

  if (isLoading) {
    return (
      <DashboardLayout role="seller">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-48 bg-muted rounded" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="seller">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Business Profile</h1>
          <p className="text-muted-foreground">Update your business information and branding</p>
        </div>

        {/* Banner & Logo Section */}
        <Card>
          <CardHeader>
            <CardTitle>Brand Images</CardTitle>
            <CardDescription>Upload your business logo and banner image</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Banner */}
            <div>
              <Label className="mb-2 block">Banner Image (1200x300 recommended)</Label>
              <div className="relative h-40 bg-muted rounded-lg overflow-hidden border-2 border-dashed border-border">
                {formData.banner_url ? (
                  <>
                    <img
                      src={formData.banner_url}
                      alt="Banner"
                      className="w-full h-full object-cover"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-2 right-2 h-8 w-8"
                      onClick={() => setFormData({ ...formData, banner_url: "" })}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors">
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Click to upload banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], "banner")}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Logo */}
            <div>
              <Label className="mb-2 block">Business Logo (Square, 400x400 recommended)</Label>
              <div className="flex items-center gap-4">
                <div className="relative w-32 h-32 bg-muted rounded-lg overflow-hidden border-2 border-dashed border-border">
                  {formData.logo_url ? (
                    <>
                      <img
                        src={formData.logo_url}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => setFormData({ ...formData, logo_url: "" })}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors">
                      <Camera className="h-6 w-6 text-muted-foreground mb-1" />
                      <span className="text-xs text-muted-foreground">Upload Logo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], "logo")}
                        disabled={uploading}
                      />
                    </label>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>Your logo will be displayed on your profile and products.</p>
                  <p>Use a square image for best results.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Tabs */}
        <Card>
          <CardContent className="pt-6">
            <Tabs defaultValue="basic">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="location">Location</TabsTrigger>
                <TabsTrigger value="business">Business Details</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" /> Business Name *
                    </Label>
                    <Input
                      value={formData.business_name}
                      onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                      placeholder="Your Business Name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Business Type</Label>
                    <Select
                      value={formData.business_type}
                      onValueChange={(value) => setFormData({ ...formData, business_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select business type" />
                      </SelectTrigger>
                      <SelectContent>
                        {businessTypes.map((type) => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Business Description
                  </Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe your business, products, and services..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Globe className="h-4 w-4" /> Website
                  </Label>
                  <Input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://www.yourwebsite.com"
                  />
                </div>
              </TabsContent>

              <TabsContent value="location" className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" /> Address
                  </Label>
                  <Textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full business address"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="City"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>State</Label>
                    <Select
                      value={formData.state}
                      onValueChange={(value) => setFormData({ ...formData, state: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {indianStates.map((state) => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Pincode</Label>
                    <Input
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      placeholder="Pincode"
                      maxLength={6}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="business" className="space-y-4 mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>GST Number</Label>
                    <Input
                      value={formData.gst_number}
                      onChange={(e) => setFormData({ ...formData, gst_number: e.target.value.toUpperCase() })}
                      placeholder="22AAAAA0000A1Z5"
                      maxLength={15}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>PAN Number</Label>
                    <Input
                      value={formData.pan_number}
                      onChange={(e) => setFormData({ ...formData, pan_number: e.target.value.toUpperCase() })}
                      placeholder="AAAAA0000A"
                      maxLength={10}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" /> Established Year
                    </Label>
                    <Input
                      type="number"
                      value={formData.established_year}
                      onChange={(e) => setFormData({ ...formData, established_year: e.target.value })}
                      placeholder="2010"
                      min={1900}
                      max={new Date().getFullYear()}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Users className="h-4 w-4" /> Number of Employees
                    </Label>
                    <Select
                      value={formData.employee_count}
                      onValueChange={(value) => setFormData({ ...formData, employee_count: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select range" />
                      </SelectTrigger>
                      <SelectContent>
                        {employeeCounts.map((count) => (
                          <SelectItem key={count} value={count}>{count}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <BadgeIndianRupee className="h-4 w-4" /> Annual Turnover
                    </Label>
                    <Select
                      value={formData.annual_turnover}
                      onValueChange={(value) => setFormData({ ...formData, annual_turnover: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select range" />
                      </SelectTrigger>
                      <SelectContent>
                        {turnovers.map((turnover) => (
                          <SelectItem key={turnover} value={turnover}>{turnover}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end mt-6 pt-6 border-t">
              <Button
                onClick={() => updateProfile.mutate(formData)}
                disabled={updateProfile.isPending || !formData.business_name}
                className="gradient-accent"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateProfile.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EditProfile;
