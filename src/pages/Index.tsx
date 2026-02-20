import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import AnimatedBackdrop from "@/components/AnimatedBackdrop";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";
import FreelancerSignupModal from "@/components/FreelancerSignupModal";

// Lazy load below-the-fold components
const HowItWorks = lazy(() => import("@/components/HowItWorks"));
const FAQ = lazy(() => import("@/components/FAQ"));
const Contact = lazy(() => import("@/components/Contact"));
const StickyCTA = lazy(() => import("@/components/StickyCTA"));
const ChatWidget = lazy(() => import("@/components/ChatWidget"));
const CustomerPortal = lazy(() => import("@/components/CustomerPortal"));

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
    <>
      <AnimatedBackdrop />
      <PageTransition>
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
          <TrialBanner onFreelancerSignup={() => setIsSignupModalOpen(true)} />
          
          <Suspense fallback={null}>
            <HowItWorks onRequestFreelancer={handleOpenRequestModal} />
            
            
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
          <ChatWidget onOpenRequestForm={handleOpenRequestModal} />
          <CustomerPortal
            open={isCustomerPortalOpen}
            onOpenChange={setIsCustomerPortalOpen}
          />
        </Suspense>
        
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
    </>
  );
};

export default Index;
