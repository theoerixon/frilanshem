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
const WhyFrilanshem = lazy(() => import("@/components/WhyFrilanshem"));
const HowItWorks = lazy(() => import("@/components/HowItWorks"));
const FAQ = lazy(() => import("@/components/FAQ"));
const Contact = lazy(() => import("@/components/Contact"));
const StickyCTA = lazy(() => import("@/components/StickyCTA"));
const ChatWidget = lazy(() => import("@/components/ChatWidget"));
const GoogleReviewButton = lazy(() => import("@/components/GoogleReviewButton"));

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
        title="Frilanshem – Hitta Kvalitetsgranskade Frilansare i Sverige"
        description="Vi matchar dig med kvalitetsgranskade frilansare – snabbt, enkelt och tryggt. Helt utan kostnad för uppdragsgivare."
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
          <GoogleReviewButton googleBusinessUrl="https://g.page/r/YOUR_GOOGLE_BUSINESS_ID/review" />
          <ChatWidget onOpenRequestForm={handleOpenRequestModal} />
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
