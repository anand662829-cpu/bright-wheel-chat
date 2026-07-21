import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Eye, Package, Image, Pencil, X, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ImageUpload } from "@/components/ImageUpload";

const COMMON_SPEC_FIELDS = [
  "Product Type", "Brand", "Material", "Grade / Quality",
  "Packaging Size", "Packaging Type", "Usage / Application", "Color",
  "Weight", "Size / Dimensions", "Country of Origin", "Model Number",
  "Warranty", "Certification", "Shelf Life", "Minimum Order Value",
];

const MyProducts = () => {
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [parentCategoryId, setParentCategoryId] = useState<string>("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category_id: "",
    price_min: "",
    price_max: "",
    price_unit: "Per Piece",
    min_order_quantity: "1",
    moq_unit: "Piece",
    images: [] as string[],
    tags: "",
    video_url: "",
    specifications: {} as Record<string, string>,
  });
  const [newSpecKey, setNewSpecKey] = useState("");
  const [newSpecValue, setNewSpecValue] = useState("");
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

  const { data: products, isLoading } = useQuery({
    queryKey: ["my-products"],
    queryFn: async () => {
      if (!sellerProfile) return [];
      const { data } = await supabase
        .from("products")
        .select("*, categories(name)")
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false });
      const rows = data || [];
      if (rows.length === 0) return rows;
      const { data: viewRows } = await supabase
        .from("product_views")
        .select("product_id")
        .in("product_id", rows.map((p: any) => p.id));
      const counts = (viewRows || []).reduce((acc: Record<string, number>, row: any) => {
        acc[row.product_id] = (acc[row.product_id] || 0) + 1;
        return acc;
      }, {});
      return rows.map((p: any) => ({ ...p, view_count: Math.max(p.view_count || 0, counts[p.id] || 0) }));
    },
    enabled: !!sellerProfile,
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

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category_id: "",
      price_min: "",
      price_max: "",
      price_unit: "Per Piece",
      min_order_quantity: "1",
      moq_unit: "Piece",
      images: [],
      tags: "",
      video_url: "",
      specifications: {},
    });
    setEditingProduct(null);
    setNewSpecKey("");
    setNewSpecValue("");
  };

  const openEditDialog = (product: any) => {
    setEditingProduct(product);
    const cat = categories?.find((c: any) => c.id === product.category_id);
    setParentCategoryId(cat?.parent_id || product.category_id || "");
    setFormData({
      name: product.name || "",
      description: product.description || "",
      category_id: product.category_id || "",
      price_min: product.price_min?.toString() || "",
      price_max: product.price_max?.toString() || "",
      price_unit: product.price_unit || "Per Piece",
      min_order_quantity: product.min_order_quantity?.toString() || "1",
      moq_unit: product.moq_unit || "Piece",
      images: (product.images as string[]) || [],
      tags: (product.tags as string[])?.join(", ") || "",
      video_url: product.video_url || "",
      specifications: (product.specifications as Record<string, string>) || {},
    });
    setOpen(true);
  };

  const addSpecification = () => {
    if (newSpecKey && newSpecValue) {
      setFormData({
        ...formData,
        specifications: {
          ...formData.specifications,
          [newSpecKey]: newSpecValue,
        },
      });
      setNewSpecKey("");
      setNewSpecValue("");
    }
  };

  const removeSpecification = (key: string) => {
    const newSpecs = { ...formData.specifications };
    delete newSpecs[key];
    setFormData({ ...formData, specifications: newSpecs });
  };

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!sellerProfile) throw new Error("Seller profile not found");
      
      const slug = data.name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now();
      const tags = data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : null;
      
      const { data: inserted, error } = await supabase.from("products").insert({
        seller_id: sellerProfile.id,
        name: data.name,
        slug,
        description: data.description || null,
        category_id: data.category_id || null,
        price_min: data.price_min ? parseFloat(data.price_min) : null,
        price_max: data.price_max ? parseFloat(data.price_max) : null,
        price_unit: data.price_unit,
        min_order_quantity: parseInt(data.min_order_quantity) || 1,
        moq_unit: data.moq_unit,
        images: data.images,
        tags,
        video_url: data.video_url || null,
        specifications: Object.keys(data.specifications).length > 0 ? data.specifications : null,
      }).select("id").maybeSingle();
      if (error) throw error;
      const { notifyIndex } = await import("@/lib/notifyIndex");
      if (inserted?.id) notifyIndex({ product_id: inserted.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      setOpen(false);
      resetForm();
      toast({ title: "Product added successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to add product", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!editingProduct) throw new Error("No product selected");
      
      const tags = data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : null;
      
      const { error } = await supabase.from("products").update({
        name: data.name,
        description: data.description || null,
        category_id: data.category_id || null,
        price_min: data.price_min ? parseFloat(data.price_min) : null,
        price_max: data.price_max ? parseFloat(data.price_max) : null,
        price_unit: data.price_unit,
        min_order_quantity: parseInt(data.min_order_quantity) || 1,
        moq_unit: data.moq_unit,
        images: data.images,
        tags,
        video_url: data.video_url || null,
        specifications: Object.keys(data.specifications).length > 0 ? data.specifications : null,
      }).eq("id", editingProduct.id);
      if (error) throw error;
      const { notifyIndex } = await import("@/lib/notifyIndex");
      notifyIndex({ product_id: editingProduct.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      setOpen(false);
      resetForm();
      toast({ title: "Product updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to update product", description: error.message, variant: "destructive" });
    },
  });

  const toggleActive = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from("products").update({ is_active }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
  });

  const handleSubmit = () => {
    if (editingProduct) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const priceUnits = ["Per Piece", "Per Kg", "Per Unit", "Per Box", "Per Set", "Per Meter", "Per Liter", "Per Ton", "Per Dozen", "Per Pack"];
  const moqUnits = ["Piece", "Pieces", "Kg", "Tons", "Liters", "Meters", "Sets", "Boxes", "Packs", "Dozens", "Units"];

  return (
    <DashboardLayout role="seller">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Products</h1>
            <p className="text-muted-foreground">Manage your product listings</p>
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gradient-accent"><Plus className="h-4 w-4 mr-2" /> Add Product</Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="details" className="mt-4">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="pricing">Pricing & MOQ</TabsTrigger>
                  <TabsTrigger value="specs">Specifications</TabsTrigger>
                  <TabsTrigger value="images">Images & Media</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input
                      placeholder="Enter product name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      placeholder="Describe your product in detail..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Parent Category *</Label>
                      <Select
                        value={parentCategoryId}
                        onValueChange={(value) => { setParentCategoryId(value); setFormData({ ...formData, category_id: "" }); }}
                      >
                        <SelectTrigger><SelectValue placeholder="Choose parent" /></SelectTrigger>
                        <SelectContent>
                          {categories?.filter((c: any) => !c.parent_id).map((cat: any) => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Sub Category</Label>
                      <Select
                        value={formData.category_id}
                        onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                        disabled={!parentCategoryId}
                      >
                        <SelectTrigger><SelectValue placeholder={parentCategoryId ? "Choose sub category" : "Pick parent first"} /></SelectTrigger>
                        <SelectContent>
                          {categories?.filter((c: any) => c.parent_id === parentCategoryId).map((cat: any) => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                          {parentCategoryId && categories?.filter((c: any) => c.parent_id === parentCategoryId).length === 0 && (
                            <SelectItem value={parentCategoryId}>Use "{categories?.find((c:any)=>c.id===parentCategoryId)?.name}" directly</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tags (comma separated)</Label>
                      <Input
                        placeholder="e.g., organic, premium, export"
                        value={formData.tags}
                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="pricing" className="space-y-4 mt-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Min Price (₹)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={formData.price_min}
                        onChange={(e) => setFormData({ ...formData, price_min: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Max Price (₹)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={formData.price_max}
                        onChange={(e) => setFormData({ ...formData, price_max: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Price Unit</Label>
                      <Select
                        value={formData.price_unit}
                        onValueChange={(value) => setFormData({ ...formData, price_unit: value })}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {priceUnits.map(u => (
                            <SelectItem key={u} value={u}>{u}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Minimum Order Quantity</Label>
                      <Input
                        type="number"
                        placeholder="1"
                        value={formData.min_order_quantity}
                        onChange={(e) => setFormData({ ...formData, min_order_quantity: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>MOQ Unit</Label>
                      <Select
                        value={formData.moq_unit}
                        onValueChange={(value) => setFormData({ ...formData, moq_unit: value })}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {moqUnits.map(u => (
                            <SelectItem key={u} value={u}>{u}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="specs" className="space-y-4 mt-4">
                  <div className="space-y-4">
                    <div>
                      <Label className="mb-2 block">Common Specifications</Label>
                      <p className="text-xs text-muted-foreground mb-3">
                        Fill the fields relevant to your product. Buyers filter and compare using these.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {COMMON_SPEC_FIELDS.map((field) => (
                          <div key={field} className="space-y-1">
                            <Label className="text-xs">{field}</Label>
                            <Input
                              placeholder={`Enter ${field.toLowerCase()}`}
                              value={formData.specifications[field] || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData((prev) => {
                                  const specs = { ...prev.specifications };
                                  if (val) specs[field] = val; else delete specs[field];
                                  return { ...prev, specifications: specs };
                                });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <Label className="mb-2 block">Add Custom Specification</Label>

                    <div className="flex gap-2">
                      <Input
                        placeholder="Specification name (e.g., Color, Weight)"
                        value={newSpecKey}
                        onChange={(e) => setNewSpecKey(e.target.value)}
                      />
                      <Input
                        placeholder="Value (e.g., Red, 500g)"
                        value={newSpecValue}
                        onChange={(e) => setNewSpecValue(e.target.value)}
                      />
                      <Button type="button" onClick={addSpecification} disabled={!newSpecKey || !newSpecValue}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    </div>


                    {Object.keys(formData.specifications).length > 0 && (
                      <div className="space-y-2">
                        <Label>Added Specifications</Label>
                        <div className="grid gap-2">
                          {Object.entries(formData.specifications).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                              <div>
                                <span className="font-medium">{key}:</span>
                                <span className="ml-2 text-muted-foreground">{value}</span>
                              </div>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-destructive"
                                onClick={() => removeSpecification(key)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-sm text-muted-foreground">
                      Add specifications like Material, Size, Color, Weight, Packaging, etc.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="images" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Product Images (up to 5)</Label>
                    <ImageUpload
                      images={formData.images}
                      onImagesChange={(images) => setFormData({ ...formData, images })}
                      maxImages={5}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Video URL (YouTube/Vimeo)</Label>
                    <Input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={formData.video_url}
                      onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Add a product demo or showcase video
                    </p>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-2 mt-6 pt-6 border-t">
                <Button variant="outline" onClick={() => { setOpen(false); resetForm(); }} className="flex-1">
                  Cancel
                </Button>
                <Button
                  className="flex-1 gradient-accent"
                  onClick={handleSubmit}
                  disabled={!formData.name || createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : editingProduct ? "Update Product" : "Add Product"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-muted" />
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-16">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No products yet</h3>
              <p className="text-muted-foreground mb-6">Add your first product to start receiving leads</p>
              <Button onClick={() => setOpen(true)} className="gradient-accent">
                <Plus className="h-4 w-4 mr-2" /> Add Your First Product
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products?.map((product: any) => (
              <Card key={product.id} className="overflow-hidden group">
                <div className="aspect-video bg-muted relative">
                  {product.images && (product.images as string[])[0] ? (
                    <img
                      src={(product.images as string[])[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Image className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Badge variant={product.is_active ? "default" : "secondary"}>
                      {product.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openEditDialog(product)}>
                      <Pencil className="h-4 w-4 mr-1" /> Edit
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold line-clamp-1">{product.name}</h3>
                      <p className="text-sm text-muted-foreground">{product.categories?.name}</p>
                    </div>
                    <Switch
                      checked={product.is_active}
                      onCheckedChange={(checked) => toggleActive.mutate({ id: product.id, is_active: checked })}
                    />
                  </div>
                  {product.price_min && (
                    <p className="font-semibold text-primary">
                      ₹{product.price_min.toLocaleString()} - ₹{product.price_max?.toLocaleString()}
                      <span className="text-xs text-muted-foreground font-normal ml-1">{product.price_unit}</span>
                    </p>
                  )}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" /> {product.view_count || 0} views
                    </span>
                    <span>MOQ: {product.min_order_quantity} {product.moq_unit}</span>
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

export default MyProducts;
