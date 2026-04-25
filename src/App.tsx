import { useState, useEffect, useCallback } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SearchProvider } from "@/contexts/SearchContext";
import { PageTransitionProvider } from "@/contexts/PageTransitionContext";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import SearchResults from "@/components/SearchResults";
import LoadingScreen from "@/components/LoadingScreen";
import PageTransition from "@/components/PageTransition";
import ProtectedAdminRoute from "@/components/ProtectedAdminRoute";
import { AnnouncementPopup } from "@/components/AnnouncementPopup";
import PageGuard from "@/components/PageGuard";
import MobileBottomNav from "@/components/MobileBottomNav";
import RouteAnalyticsTracker from "@/components/RouteAnalyticsTracker";
import Index from "./pages/Index";
import Tools from "./pages/Tools";
import Packs from "./pages/Packs";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import WhyUs from "./pages/WhyUs";
import About from "./pages/About";
import ProductDetail from "./pages/ProductDetail";
import PackDetail from "./pages/PackDetail";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import TermsOfService from "./pages/TermsOfService";
import Contact from "./pages/Contact";

const queryClient = new QueryClient();

const AppContent = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [contentReady, setContentReady] = useState(false);

  const checkIfLoaded = useCallback(() => {
    if (document.readyState === 'complete') {
      const images = document.querySelectorAll('img');
      const allImagesLoaded = Array.from(images).every(
        (img) => img.complete && img.naturalHeight !== 0
      );
      
      if (allImagesLoaded || images.length === 0) {
        setContentReady(true);
      }
    }
  }, []);

  // Minimum loading time of 2 seconds
  useEffect(() => {
    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 2000);

    return () => clearTimeout(minTimer);
  }, []);

  // Check when content is ready
  useEffect(() => {
    if (document.readyState === 'complete') {
      setTimeout(checkIfLoaded, 100);
    }

    const handleLoad = () => {
      setTimeout(checkIfLoaded, 100);
    };

    window.addEventListener('load', handleLoad);

    const interval = setInterval(() => {
      if (document.readyState === 'complete') {
        checkIfLoaded();
      }
    }, 200);

    // Fallback: max 5 seconds loading
    const fallbackTimer = setTimeout(() => {
      setContentReady(true);
    }, 5000);

    return () => {
      window.removeEventListener('load', handleLoad);
      clearInterval(interval);
      clearTimeout(fallbackTimer);
    };
  }, [checkIfLoaded]);

  // Only hide loading when both minimum time has passed AND content is ready
  useEffect(() => {
    if (minTimeElapsed && contentReady) {
      setIsLoading(false);
    }
  }, [minTimeElapsed, contentReady]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <PageTransitionProvider>
      <div className="animate-fade-in pb-20 lg:pb-0">
        <RouteAnalyticsTracker />
        <PageTransition />
        <SearchResults />
        <AnnouncementPopup />
        <MobileBottomNav />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/tools" element={<PageGuard slug="tools"><Tools /></PageGuard>} />
          <Route path="/packs" element={<PageGuard slug="packs"><Packs /></PageGuard>} />
          <Route path="/pack/:id" element={<PageGuard slug="packs"><PackDetail /></PageGuard>} />
          <Route path="/courses" element={<PageGuard slug="courses"><Courses /></PageGuard>} />
          <Route path="/course/:id" element={<PageGuard slug="courses"><CourseDetail /></PageGuard>} />
          <Route path="/why-us" element={<PageGuard slug="why-us"><WhyUs /></PageGuard>} />
          <Route path="/about" element={<PageGuard slug="about"><About /></PageGuard>} />
          <Route path="/product/:slug" element={<PageGuard slug="tools"><ProductDetail /></PageGuard>} />
          <Route path="/privacy-policy" element={<PageGuard slug="privacy-policy"><PrivacyPolicy /></PageGuard>} />
          <Route path="/refund-policy" element={<PageGuard slug="refund-policy"><RefundPolicy /></PageGuard>} />
          <Route path="/terms-of-service" element={<PageGuard slug="terms-of-service"><TermsOfService /></PageGuard>} />
          <Route path="/contact" element={<PageGuard slug="contact"><Contact /></PageGuard>} />
          <Route path="/syneking" element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          } />
          <Route path="/syneking/login" element={<AdminLogin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </PageTransitionProvider>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CurrencyProvider>
        <SearchProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </SearchProvider>
      </CurrencyProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
