import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  FileText,
  Heart,
  BarChart3,
  CreditCard,
  Users,
  Settings,
  Building2,
  Tag,
  MessageSquare,
  Shield,
  Briefcase,
  Clock,
  Target,
  TrendingUp,
  DollarSign,
} from "lucide-react";

interface SidebarLink {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface DashboardSidebarProps {
  role: "buyer" | "seller" | "admin" | "sales_agent";
}

const buyerLinks: SidebarLink[] = [
  { label: "Dashboard", href: "/buyer", icon: LayoutDashboard },
  { label: "My Requirements", href: "/buyer/requirements", icon: FileText },
  { label: "My Enquiries", href: "/buyer/leads", icon: MessageSquare },
  { label: "Saved Suppliers", href: "/buyer/saved", icon: Heart },
];

const sellerLinks: SidebarLink[] = [
  { label: "Dashboard", href: "/seller", icon: LayoutDashboard },
  { label: "My Products", href: "/seller/products", icon: Package },
  { label: "Lead Inbox", href: "/seller/leads", icon: MessageSquare },
  { label: "Deal Pipeline", href: "/seller/deals", icon: Target },
  { label: "Analytics", href: "/seller/analytics", icon: BarChart3 },
  { label: "Availability", href: "/seller/availability", icon: Clock },
  { label: "Subscription", href: "/seller/subscription", icon: CreditCard },
];

const adminLinks: SidebarLink[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Manage Users", href: "/admin/users", icon: Users },
  { label: "Manage Sellers", href: "/admin/sellers", icon: Briefcase },
  { label: "Categories", href: "/admin/categories", icon: Tag },
  { label: "Lead Pricing", href: "/admin/pricing", icon: DollarSign },
  { label: "All Leads", href: "/admin/leads", icon: MessageSquare },
  { label: "Analytics", href: "/admin/analytics", icon: TrendingUp },
  { label: "Subscription Plans", href: "/admin/plans", icon: CreditCard },
  { label: "Platform Settings", href: "/admin/settings", icon: Settings },
];

export function DashboardSidebar({ role }: DashboardSidebarProps) {
  const location = useLocation();

  const links = role === "admin" || role === "sales_agent" 
    ? adminLinks 
    : role === "seller" 
      ? sellerLinks 
      : buyerLinks;

  const roleLabels = {
    buyer: "Buyer",
    seller: "Seller",
    admin: "Admin",
    sales_agent: "Sales Agent",
  };

  return (
    <aside className="w-64 border-r bg-card min-h-[calc(100vh-4rem)] hidden lg:block">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
            <Shield className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <p className="font-semibold">{roleLabels[role]} Portal</p>
            <p className="text-xs text-muted-foreground">Manage your account</p>
          </div>
        </div>
      </div>

      <nav className="p-4 space-y-1">
        {links.map((link) => {
          const isActive = location.pathname === link.href;
          return (
            <Link
              key={link.href}
              to={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-4 left-4 right-4">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Building2 className="h-4 w-4" />
          Back to Marketplace
        </Link>
      </div>
    </aside>
  );
}
