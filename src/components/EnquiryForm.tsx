import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  });

  // Submit enquiry
  const submitEnquiry = useMutation({
    mutationFn: async () => {
      if (form.name.trim().length < 2) throw new Error("Please enter your name");
      if (form.phone.replace(/\D/g, "").length < 7) throw new Error("Please enter a valid mobile number");
      if (!product.seller_profiles?.id) throw new Error("Seller not found");
      
      const { error } = await supabase.from("leads").insert({
        buyer_id: null,
        guest_name: form.name.trim(),
        guest_phone: form.phone.trim(),
        seller_id: product.seller_profiles.id,
        product_id: product.id,
        message: `Product enquiry: ${product.name}\nName: ${form.name.trim()}\nMobile: ${form.phone.trim()}`,
        status: "new",
        source: "public_product_enquiry",
        metadata: {
          product_name: product.name,
          seller_name: product.seller_profiles.business_name,
        },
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
      setForm({ name: "", phone: "" });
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
                inputMode="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter your mobile number"
              />
            </div>
          </div>

          <Button
            className="w-full gradient-accent text-lg py-6"
            onClick={() => submitEnquiry.mutate()}
            disabled={submitEnquiry.isPending || !form.name || !form.phone}
          >
            {submitEnquiry.isPending ? "Sending..." : "Get Best Price"}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            By submitting, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}