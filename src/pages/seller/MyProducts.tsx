import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Eye, Package, Image, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ImageUpload } from "@/components/ImageUpload";

const MyProducts = () => {
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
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
    specifications: {} as Record<string, string>,
  });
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
      return data || [];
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
      specifications: {},
    });
    setEditingProduct(null);
  };

  const openEditDialog = (product: any) => {
    setEditingProduct(product);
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
      specifications: (product.specifications as Record<string, string>) || {},
    });
    setOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!sellerProfile) throw new Error("Seller profile not found");
      
      const slug = data.name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now();
      const tags = data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : null;
      
      const { error } = await supabase.from("products").insert({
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
        specifications: Object.keys(data.specifications).length > 0 ? data.specifications : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      setOpen(false);
      resetForm();
      toast({ title: "Product added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add product", variant: "destructive" });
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
        specifications: Object.keys(data.specifications).length > 0 ? data.specifications : null,
      }).eq("id", editingProduct.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
      setOpen(false);
      resetForm();
      toast({ title: "Product updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update product", variant: "destructive" });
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
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="details" className="mt-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="pricing">Pricing</TabsTrigger>
                  <TabsTrigger value="images">Images</TabsTrigger>
                </TabsList>
                <TabsContent value="details" className="space-y-4 mt-4">
                  <Input
                    placeholder="Product Name *"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <Textarea
                    placeholder="Product Description"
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
                  <Input
                    placeholder="Tags (comma separated)"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  />
                </TabsContent>
                <TabsContent value="pricing" className="space-y-4 mt-4">
                  <div className="grid grid-cols-3 gap-4">
                    <Input
                      type="number"
                      placeholder="Min Price (₹)"
                      value={formData.price_min}
                      onChange={(e) => setFormData({ ...formData, price_min: e.target.value })}
                    />
                    <Input
                      type="number"
                      placeholder="Max Price (₹)"
                      value={formData.price_max}
                      onChange={(e) => setFormData({ ...formData, price_max: e.target.value })}
                    />
                    <Select
                      value={formData.price_unit}
                      onValueChange={(value) => setFormData({ ...formData, price_unit: value })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["Per Piece", "Per Kg", "Per Unit", "Per Box", "Per Set", "Per Meter", "Per Liter"].map(u => (
                          <SelectItem key={u} value={u}>{u}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="number"
                      placeholder="Min Order Quantity"
                      value={formData.min_order_quantity}
                      onChange={(e) => setFormData({ ...formData, min_order_quantity: e.target.value })}
                    />
                    <Input
                      placeholder="MOQ Unit (e.g., Pieces, Kg)"
                      value={formData.moq_unit}
                      onChange={(e) => setFormData({ ...formData, moq_unit: e.target.value })}
                    />
                  </div>
                </TabsContent>
                <TabsContent value="images" className="mt-4">
                  <ImageUpload
                    images={formData.images}
                    onImagesChange={(images) => setFormData({ ...formData, images })}
                    maxImages={5}
                  />
                </TabsContent>
              </Tabs>
              <div className="flex gap-2 mt-6">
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
                      ₹{product.price_min} - ₹{product.price_max}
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
