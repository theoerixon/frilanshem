import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import SEO from "@/components/SEO";

import Footer from "@/components/Footer";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";
import FreelancerSignupModal from "@/components/FreelancerSignupModal";
import CustomerPortal from "@/components/CustomerPortal";

// Lazy load below-the-fold components
const WhyFrilanshem = lazyWithRetry(() => import("@/components/WhyFrilanshem"));
const HowItWorks = lazyWithRetry(() => import("@/components/HowItWorks"));
const FAQ = lazyWithRetry(() => import("@/components/FAQ"));
const Contact = lazyWithRetry(() => import("@/components/Contact"));
const StickyCTA = lazyWithRetry(() => import("@/components/StickyCTA"));



const Index = () => {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isCustomerPortalOpen, setIsCustomerPortalOpen] = useState(false);

  const handleOpenRequestModal = () => {
    setIsRequestModalOpen(true);
  };

  const handleOpenCustomerPortal = () => {
    setIsCustomerPortalOpen(true);
  };

  return (
    <PageTransition>
      <SEO
        title="Frilanshem – Hitta Frilansare i Sverige"
        description="Frilanshem kopplar ihop företag och privatpersoner med kvalitetsgranskade frilansare. Snabbt, enkelt och tryggt."
        canonical="/"
      />
      <div className="min-h-screen relative z-10">
        <Header
          onRequestFreelancer={handleOpenRequestModal} 
          onOpenCustomerPortal={handleOpenCustomerPortal}
        />
        <main>
          <Hero 
            onRequestFreelancer={handleOpenRequestModal} 
            onFreelancerSignup={() => setIsSignupModalOpen(true)}
          />
          
          <Suspense fallback={null}>
            <HowItWorks onRequestFreelancer={handleOpenRequestModal} />
            <WhyFrilanshem />
            
            
            <FAQ />
            <Contact 
              onRequestFreelancer={handleOpenRequestModal} 
              onFreelancerSignup={() => setIsSignupModalOpen(true)}
            />
          </Suspense>
        </main>
        
        <Footer />
        
        <Suspense fallback={null}>
          <StickyCTA onRequestFreelancer={handleOpenRequestModal} />
        </Suspense>
        
        <CustomerPortal
          open={isCustomerPortalOpen}
          onOpenChange={setIsCustomerPortalOpen}
        />
        
        <RequestFreelancerModal 
          open={isRequestModalOpen} 
          onOpenChange={setIsRequestModalOpen}
        />
        <FreelancerSignupModal 
          open={isSignupModalOpen} 
          onOpenChange={setIsSignupModalOpen} 
        />
      </div>
    </PageTransition>
  );
};

export default Index;
