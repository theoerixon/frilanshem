import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import useSmoothScroll from "@/hooks/useSmoothScroll";

// Lazy load pages
const Index = lazy(() => import("@/pages/Index"));
const Terms = lazy(() => import("@/pages/Terms"));
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"));
const CookiePolicy = lazy(() => import("@/pages/CookiePolicy"));
const GDPR = lazy(() => import("@/pages/GDPR"));
const FreelancerAuth = lazy(() => import("@/pages/FreelancerAuth"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const ForFreelancersPage = lazy(() => import("@/pages/ForFreelancersPage"));
const AboutUs = lazy(() => import("@/pages/AboutUs"));
const SubscriptionSuccess = lazy(() => import("@/pages/SubscriptionSuccess"));
const CompanyInfo = lazy(() => import("@/pages/CompanyInfo"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Logout = lazy(() => import("@/pages/Logout"));
const VerificationSuccess = lazy(() => import("@/pages/VerificationSuccess"));

// Minimal loading fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function AnimatedRoutes() {
  const location = useLocation();

  // Enable smooth scrolling for anchor links
  useSmoothScroll();

  // Disable browser's native scroll restoration so we control it
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      const previous = window.history.scrollRestoration;
      window.history.scrollRestoration = "manual";
      return () => {
        window.history.scrollRestoration = previous;
      };
    }
  }, []);

  // Always scroll to top on route change (ignore hash — useSmoothScroll handles that)
  useLayoutEffect(() => {
    if (location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location.pathname, location.hash]);

  return (
    // Suspense must sit OUTSIDE AnimatePresence: framer-motion attaches a ref to
    // its direct child, and <Suspense> cannot hold one (dev warning + broken
    // exit animations). Each page supplies its own PageTransition wrapper.
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Index />} />
          <Route path="/villkor" element={<Terms />} />
          <Route path="/integritetspolicy" element={<PrivacyPolicy />} />
          <Route path="/cookiepolicy" element={<CookiePolicy />} />
          <Route path="/gdpr" element={<GDPR />} />
          <Route path="/for-frilansare" element={<ForFreelancersPage />} />
          <Route path="/om-oss" element={<AboutUs />} />
          <Route path="/foretagsinformation" element={<CompanyInfo />} />
          <Route path="/frilansare/logga-in" element={<FreelancerAuth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/prenumeration/tack" element={<SubscriptionSuccess />} />
          <Route path="/logga-ut" element={<Logout />} />
          <Route path="/verifierad" element={<VerificationSuccess />} />
          <Route path="/kontakt" element={<Navigate to="/#kontakt" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
