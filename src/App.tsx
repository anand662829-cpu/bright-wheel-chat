import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Auth
import Auth from "./pages/Auth";

// Public Pages
import Home from "./pages/Home";
import Search from "./pages/Search";
import ProductDetail from "./pages/ProductDetail";
import SellerProfile from "./pages/SellerProfile";
import Categories from "./pages/Categories";
import CategoryPage from "./pages/CategoryPage";
import SuppliersByCityCategory from "./pages/SuppliersByCityCategory";
import LocalLandingPage from "./pages/LocalLandingPage";
import LocalLandingPages from "./pages/admin/LocalLandingPages";
import PostRequirement from "./pages/PostRequirement";
import MatchedLeads from "./pages/seller/MatchedLeads";

// Seller Pages
import SellerDashboard from "./pages/seller/Dashboard";
import SellerOnboarding from "./pages/seller/Onboarding";
import MyProducts from "./pages/seller/MyProducts";
import LeadInbox from "./pages/seller/LeadInbox";
import SellerAnalytics from "./pages/seller/Analytics";
import Subscription from "./pages/seller/Subscription";
import EditProfile from "./pages/seller/EditProfile";
import SellerAvailability from "./pages/seller/Availability";
import DealPipeline from "./pages/seller/DealPipeline";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import SellerDetail from "./pages/admin/SellerDetail";
import ManageSellers from "./pages/admin/ManageSellers";
import ManageCategories from "./pages/admin/ManageCategories";
import ManagePlans from "./pages/admin/ManagePlans";
import ManageLeads from "./pages/admin/ManageLeads";
import ManageRequirements from "./pages/admin/ManageRequirements";
import PlatformSettings from "./pages/admin/PlatformSettings";
import AdminAnalytics from "./pages/admin/Analytics";
import LeadPricing from "./pages/admin/LeadPricing";
import AutoLeads from "./pages/admin/AutoLeads";
import TodayAnalysis from "./pages/admin/TodayAnalysis";
import ScrollToTop from "./components/ScrollToTop";
import { ExitIntentDialog } from "./components/ExitIntentDialog";
import { CookieConsentPrompt } from "./components/CookieConsentPrompt";
import { LaunchSpecialBanner } from "./components/LaunchSpecialBanner";

import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import RefundPolicy from "./pages/RefundPolicy";
import FindBusinesses from "./pages/FindBusinesses";
import DirectoryPage from "./pages/directory/DirectoryPage";
import BrandPage from "./pages/directory/BrandPage";
import CityHubPage from "./pages/directory/CityHubPage";
import BuyingGuide from "./pages/directory/BuyingGuide";
import { RedirectHandler } from "./components/RedirectHandler";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <RedirectHandler />
        <ExitIntentDialog />
        <CookieConsentPrompt />
        <LaunchSpecialBanner />
        <Routes>
          {/* Public Routes (anonymous buyers) */}
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/search" element={<Search />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/seller-profile/:slug" element={<SellerProfile />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/suppliers/:categorySlug/:citySlug" element={<SuppliersByCityCategory />} />
          <Route path="/manufacturers/:categorySlug" element={<DirectoryPage role="manufacturers" />} />
          <Route path="/manufacturers/:categorySlug/:citySlug" element={<DirectoryPage role="manufacturers" />} />
          <Route path="/suppliers/:categorySlug" element={<DirectoryPage role="suppliers" />} />
          <Route path="/exporters/:categorySlug" element={<DirectoryPage role="exporters" />} />
          <Route path="/exporters/:categorySlug/:citySlug" element={<DirectoryPage role="exporters" />} />
          <Route path="/wholesalers/:categorySlug" element={<DirectoryPage role="wholesalers" />} />
          <Route path="/wholesalers/:categorySlug/:citySlug" element={<DirectoryPage role="wholesalers" />} />
          <Route path="/brand/:brandSlug" element={<BrandPage />} />
          <Route path="/brand/:brandSlug/:categorySlug" element={<BrandPage />} />
          <Route path="/city/:citySlug" element={<CityHubPage />} />
          <Route path="/city/:citySlug/:categorySlug" element={<CityHubPage />} />
          <Route path="/guides/:categorySlug" element={<BuyingGuide />} />
          <Route path="/local/:slug" element={<LocalLandingPage />} />
          <Route path="/post-requirement" element={<PostRequirement />} />
          <Route path="/requirements" element={<PostRequirement />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/find-businesses" element={<FindBusinesses />} />


          {/* Seller Routes */}
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="/seller/onboarding" element={<SellerOnboarding />} />
          <Route path="/seller/products" element={<MyProducts />} />
          <Route path="/seller/leads" element={<LeadInbox />} />
          <Route path="/seller/matched-leads" element={<MatchedLeads />} />
          <Route path="/seller/analytics" element={<SellerAnalytics />} />
          <Route path="/seller/subscription" element={<Subscription />} />
          <Route path="/seller/profile" element={<EditProfile />} />
          <Route path="/seller/availability" element={<SellerAvailability />} />
          <Route path="/seller/deals" element={<DealPipeline />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/sellers" element={<ManageSellers />} />
          <Route path="/admin/sellers/:id" element={<SellerDetail />} />
          <Route path="/admin/categories" element={<ManageCategories />} />
          <Route path="/admin/plans" element={<ManagePlans />} />
          <Route path="/admin/leads" element={<ManageLeads />} />
          <Route path="/admin/requirements" element={<ManageRequirements />} />
          <Route path="/admin/pricing" element={<LeadPricing />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/settings" element={<PlatformSettings />} />
          <Route path="/admin/auto-leads" element={<AutoLeads />} />
          <Route path="/admin/today" element={<TodayAnalysis />} />
          <Route path="/admin/local-pages" element={<LocalLandingPages />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
