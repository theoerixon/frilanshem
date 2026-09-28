import { lazyWithRetry } from "@/lib/lazyWithRetry";
// Force HMR cache refresh
import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/components/ThemeProvider";
import { HelmetProvider } from "react-helmet-async";
import AnimatedRoutes from "@/components/AnimatedRoutes";
import ChunkErrorBoundary from "@/components/ChunkErrorBoundary";

const CookieBanner = lazyWithRetry(() => import("./components/CookieBanner"));

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <ChunkErrorBoundary>
                <AnimatedRoutes />
              </ChunkErrorBoundary>
              <Suspense fallback={null}>
                <CookieBanner />
              </Suspense>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
