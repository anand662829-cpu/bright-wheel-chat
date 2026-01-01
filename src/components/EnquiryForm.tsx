import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Package, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

interface EnquiryFormProps {
  product: {
    id: string;
    name: string;
    images?: string[];
    seller_profiles?: {
      id: string;
      business_name: string;
    };
  };
  trigger?: React.ReactNode;
}

export function EnquiryForm({ product, trigger }: EnquiryFormProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    quantity: "",
    unit: "Pieces",
    message: "",
  });

  // Get current user
  const { data: currentUser } = useQuery({
    queryKey: ["current-user-enquiry"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      return { ...user, profile };
    },
  });

  // Pre-fill form with user data
  useEffect(() => {
    if (currentUser?.profile) {
      setForm((prev) => ({
        ...prev,
        name: currentUser.profile?.full_name || "",
        email: currentUser.email || "",
        phone: currentUser.profile?.phone || "",
      }));
    }
  }, [currentUser]);

  // Submit enquiry
  const submitEnquiry = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Please login to send enquiry");
      if (!product.seller_profiles?.id) throw new Error("Seller not found");
      
      const { error } = await supabase.from("leads").insert({
        buyer_id: currentUser.id,
        seller_id: product.seller_profiles.id,
        product_id: product.id,
        message: `Product: ${product.name}\n\nName: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\nQuantity: ${form.quantity} ${form.unit}\n\nMessage:\n${form.message}`,
        quantity: parseInt(form.quantity) || null,
        quantity_unit: form.unit,
        status: "new",
      });
      if (error) throw error;

      // Increment enquiry count
      await supabase
        .from("products")
        .update({ enquiry_count: 1 })
        .eq("id", product.id);
    },
    onSuccess: () => {
      toast({ 
        title: "Enquiry sent successfully!", 
        description: `Your enquiry for "${product.name}" has been sent to ${product.seller_profiles?.business_name}. They will contact you soon.` 
      });
      setOpen(false);
      setForm({ name: "", phone: "", email: "", quantity: "", unit: "Pieces", message: "" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const images = product.images || [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gradient-accent hover:opacity-90">
            <MessageSquare className="h-4 w-4 mr-2" />
            Send Enquiry
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Send Enquiry</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          {/* Product Preview */}
          <div className="p-3 bg-muted rounded-lg flex items-center gap-3">
            {images.length > 0 ? (
              <img src={images[0]} alt="" className="w-14 h-14 object-cover rounded" />
            ) : (
              <div className="w-14 h-14 bg-background rounded flex items-center justify-center">
                <Package className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm line-clamp-2">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.seller_profiles?.business_name}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div>
              <Label htmlFor="name">Your Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter your full name"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter your phone number"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your email"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="quantity">Quantity Required *</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  placeholder="e.g. 100"
                />
              </div>
              <div>
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="Pieces, Kg, etc."
                />
              </div>
            </div>
            <div>
              <Label htmlFor="message">Additional Requirements</Label>
              <Textarea
                id="message"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Describe your specific requirements, preferred specifications, delivery location, timeline, etc."
                rows={4}
              />
            </div>
          </div>

          <Button
            className="w-full gradient-accent text-lg py-6"
            onClick={() => submitEnquiry.mutate()}
            disabled={submitEnquiry.isPending || !form.name || !form.phone || !form.quantity}
          >
            {submitEnquiry.isPending ? "Sending..." : "Submit Enquiry"}
          </Button>

          {!currentUser && (
            <p className="text-sm text-center text-muted-foreground">
              Please <Link to="/auth" className="text-primary font-medium hover:underline">sign in</Link> to send enquiry
            </p>
          )}

          <p className="text-xs text-center text-muted-foreground">
            By submitting, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}