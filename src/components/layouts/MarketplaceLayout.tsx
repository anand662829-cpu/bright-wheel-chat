import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import {
  Search,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Package,
  FileText,
  Heart,
  LayoutDashboard,
  Settings,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

interface MarketplaceLayoutProps {
  children: React.ReactNode;
  showSearch?: boolean;
}

export function MarketplaceLayout({ children, showSearch = true }: MarketplaceLayoutProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    setProfile(data);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
    toast({ title: "Signed out successfully" });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const getDashboardLink = () => {
    if (!profile) return "/seller";
    switch (profile.role) {
      case "admin":
      case "super_admin":
        return "/admin";
      case "sales_agent":
        return "/admin";
      default:
        return "/seller";
    }
  };


  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <Building2 className="h-8 w-8 text-accent" />
              <span className="text-xl font-bold hidden sm:block">B2B Market</span>
            </Link>

            {/* Search Bar */}
            {showSearch && (
              <form onSubmit={handleSearch} className="flex-1 max-w-xl hidden md:flex">
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search products, suppliers, services..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4"
                  />
                </div>
              </form>
            )}

            {/* Navigation */}
            <nav className="hidden lg:flex items-center gap-6">
              <Link to="/categories" className="text-sm font-medium hover:text-accent transition-colors">
                Categories
              </Link>
              <Link to="/search" className="text-sm font-medium hover:text-accent transition-colors">
                Products
              </Link>
            </nav>

            {/* User Menu */}
            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <Button variant="outline" size="sm" asChild className="hidden sm:flex">
                    <Link to="/post-requirement">Post Requirement</Link>
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="gap-2">
                        <UserIcon className="h-4 w-4" />
                        <span className="hidden sm:inline">{profile?.full_name || "Account"}</span>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <div className="px-2 py-1.5">
                        <p className="text-sm font-medium">{profile?.full_name || "User"}</p>
                        <p className="text-xs text-muted-foreground capitalize">{profile?.role || "seller"}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to={getDashboardLink()} className="flex items-center gap-2">
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>

                      {profile?.role === "seller" && (
                        <>
                          <DropdownMenuItem asChild>
                            <Link to="/seller/products" className="flex items-center gap-2">
                              <Package className="h-4 w-4" />
                              My Products
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to="/seller/leads" className="flex items-center gap-2">
                              <FileText className="h-4 w-4" />
                              Lead Inbox
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      {(profile?.role === "admin" || profile?.role === "super_admin") && (
                        <DropdownMenuItem asChild>
                          <Link to="/admin/settings" className="flex items-center gap-2">
                            <Settings className="h-4 w-4" />
                            Platform Settings
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign Out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" asChild className="hidden sm:flex">
                    <Link to="/post-requirement">Post Requirement</Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                    <Link to="/auth">Seller Login</Link>
                  </Button>
                  <Button size="sm" asChild className="gradient-accent hidden sm:flex">
                    <Link to="/auth">Sell on B2B</Link>
                  </Button>
                </div>
              )}


              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Search */}
          {showSearch && (
            <form onSubmit={handleSearch} className="md:hidden pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </form>
          )}
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t bg-card">
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
              <Link
                to="/categories"
                className="px-4 py-2 rounded-md hover:bg-muted transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Categories
              </Link>
              <Link
                to="/search"
                className="px-4 py-2 rounded-md hover:bg-muted transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Products
              </Link>
              <Link
                to="/post-requirement"
                className="px-4 py-2 rounded-md bg-accent text-accent-foreground font-medium hover:opacity-90 transition-opacity"
                onClick={() => setMobileMenuOpen(false)}
              >
                Post Requirement
              </Link>
              {!user && (
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-md border font-medium hover:bg-muted transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Seller Login / Sell on B2B
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="pb-20 md:pb-0">{children}</main>

      <div className="fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur p-3 md:hidden">
        <Button asChild className="w-full h-12 gradient-accent font-semibold">
          <Link to="/post-requirement">Post Requirement & Get Best Prices</Link>
        </Button>
      </div>

      {/* Footer */}
      <footer className="border-t bg-card mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-semibold mb-4">For Customers</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/search" className="hover:text-foreground">Find Products</Link></li>
                <li><Link to="/post-requirement" className="hover:text-foreground">Post Requirements</Link></li>
                <li><Link to="/categories" className="hover:text-foreground">Browse Categories</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Sellers</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/seller/onboarding" className="hover:text-foreground">Become a Seller</Link></li>
                <li><Link to="/seller/subscription" className="hover:text-foreground">Pricing Plans</Link></li>
                <li><Link to="/seller" className="hover:text-foreground">Seller Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-foreground">About Us</Link></li>
                <li><Link to="#" className="hover:text-foreground">Contact</Link></li>
                <li><Link to="#" className="hover:text-foreground">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-foreground">Privacy Policy</Link></li>
                <li><Link to="#" className="hover:text-foreground">Terms of Service</Link></li>
                <li><Link to="#" className="hover:text-foreground">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>© 2024 B2B Marketplace. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
