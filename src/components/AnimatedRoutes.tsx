import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import useSmoothScroll from "@/hooks/useSmoothScroll";

// Lazy load pages
const Index = lazyWithRetry(() => import("@/pages/Index"));
const Terms = lazyWithRetry(() => import("@/pages/Terms"));
const PrivacyPolicy = lazyWithRetry(() => import("@/pages/PrivacyPolicy"));
const CookiePolicy = lazyWithRetry(() => import("@/pages/CookiePolicy"));
const GDPR = lazyWithRetry(() => import("@/pages/GDPR"));
const ExtendAssignment = lazyWithRetry(() => import("@/pages/ExtendAssignment"));
const FreelancerAuth = lazyWithRetry(() => import("@/pages/FreelancerAuth"));
const Dashboard = lazyWithRetry(() => import("@/pages/Dashboard"));
const ForFreelancersPage = lazyWithRetry(() => import("@/pages/ForFreelancersPage"));
const AboutUs = lazyWithRetry(() => import("@/pages/AboutUs"));
const SubscriptionSuccess = lazyWithRetry(() => import("@/pages/SubscriptionSuccess"));
const CompanyInfo = lazyWithRetry(() => import("@/pages/CompanyInfo"));
const NotFound = lazyWithRetry(() => import("@/pages/NotFound"));
const Logout = lazyWithRetry(() => import("@/pages/Logout"));
const VerificationSuccess = lazyWithRetry(() => import("@/pages/VerificationSuccess"));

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
    <Suspense fallback={<PageLoader />}>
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

        <Route path="/uppdrag/forlang" element={<ExtendAssignment />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
