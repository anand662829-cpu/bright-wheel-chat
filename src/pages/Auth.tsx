import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Building2, Store, ArrowRight } from "lucide-react";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) redirectBasedOnRole(session.user.id);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      if (session) redirectBasedOnRole(session.user.id);
    });
    return () => subscription.unsubscribe();
  }, []);

  const redirectBasedOnRole = async (userId: string) => {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (profile?.role === "admin" || profile?.role === "super_admin") {
      navigate("/admin");
      return;
    }
    // Everyone else routes through seller portal
    const { data: sellerProfile } = await supabase
      .from("seller_profiles")
      .select("id, status")
      .eq("user_id", userId)
      .maybeSingle();

    if (!sellerProfile) {
      navigate("/seller/onboarding");
    } else {
      navigate("/seller");
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast({ title: "Welcome back!" });
        if (data.user) redirectBasedOnRole(data.user.id);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, phone, role: "seller" },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });
        if (error) throw error;
        if (data.user && !data.session) {
          toast({
            title: "Check your email",
            description: "Verify your email to start selling.",
          });
        } else if (data.user) {
          toast({ title: "Seller account created!", description: "Complete your business profile to start receiving leads." });
          redirectBasedOnRole(data.user.id);
        }
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="relative z-10 text-center space-y-8 max-w-lg">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10">
              <Building2 className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white tracking-tight">Sell on Upcurv Trade</h1>
          <p className="text-xl text-white/70 font-medium leading-relaxed">
            Connect with large-volume buyers across India. Get verified, get leads, grow your business.
          </p>
          <div className="grid grid-cols-3 gap-6 pt-8">
            <div className="text-center p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="text-3xl font-bold text-white">10K+</div>
              <div className="text-sm text-white/60 mt-1">Active Sellers</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="text-3xl font-bold text-white">50K+</div>
              <div className="text-sm text-white/60 mt-1">Products</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="text-3xl font-bold text-white">1M+</div>
              <div className="text-sm text-white/60 mt-1">Leads Served</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-8 bg-background">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 mb-4 lg:hidden">
              <Building2 className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">Upcurv Trade</h1>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 rounded-full bg-accent/10 border border-accent/20">
              <Store className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium text-accent">Seller Portal</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              {isLogin ? "Welcome back" : "Create your seller account"}
            </h2>
            <p className="text-muted-foreground mt-2">
              {isLogin ? "Sign in to manage your products and leads" : "Start receiving qualified buyer enquiries"}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Business / Full Name</Label>
                  <Input id="fullName" placeholder="Acme Industries" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="business@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>
            <Button type="submit" className="w-full gradient-accent" disabled={loading}>
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Please wait...</>
              ) : isLogin ? (
                <>Sign In<ArrowRight className="ml-2 h-4 w-4" /></>
              ) : (
                <>Create Seller Account<ArrowRight className="ml-2 h-4 w-4" /></>
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t"></div></div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-background text-muted-foreground">
                {isLogin ? "New to the platform?" : "Already have an account?"}
              </span>
            </div>
          </div>

          <Button variant="outline" className="w-full" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Create a seller account" : "Sign in instead"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Looking to buy?{" "}
            <a href="/" className="text-primary font-medium hover:underline">
              Browse suppliers and post your requirement
            </a>{" "}
            — no signup needed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
