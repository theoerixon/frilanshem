import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import AnimatedBackground from "@/components/AnimatedBackground";

// Lazy load below-the-fold components
const TrustedByMarquee = lazy(() => import("@/components/TrustedByMarquee"));
const BenefitsGrid = lazy(() => import("@/components/BenefitsGrid"));
const FeatureMarquee = lazy(() => import("@/components/FeatureMarquee"));
const HowItWorks = lazy(() => import("@/components/HowItWorks"));
const TestimonialMarquee = lazy(() => import("@/components/TestimonialMarquee"));
const FAQ = lazy(() => import("@/components/FAQ"));
const FinalCTA = lazy(() => import("@/components/FinalCTA"));
const Contact = lazy(() => import("@/components/Contact"));
const Footer = lazy(() => import("@/components/Footer"));

const StickyCTA = lazy(() => import("@/components/StickyCTA"));
const ChatWidget = lazy(() => import("@/components/ChatWidget"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));
const FreelancerSignupModal = lazy(() => import("@/components/FreelancerSignupModal"));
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
    <PageTransition>
      <div className="min-h-screen relative">
        {/* Global animated particle background */}
        <AnimatedBackground />
        
        <Header
          onRequestFreelancer={handleOpenRequestModal} 
          onFreelancerSignup={() => setIsSignupModalOpen(true)}
          onOpenCustomerPortal={handleOpenCustomerPortal}
        />
        <main className="relative z-[1]">
          <Hero 
            onRequestFreelancer={handleOpenRequestModal} 
            onFreelancerSignup={() => setIsSignupModalOpen(true)}
          />
          
          <Suspense fallback={null}>
            <TrustedByMarquee />
            <BenefitsGrid />
            <FeatureMarquee />
            <HowItWorks onRequestFreelancer={handleOpenRequestModal} />
            <TestimonialMarquee />
            <FAQ />
            <FinalCTA 
              onRequestFreelancer={handleOpenRequestModal} 
              onFreelancerSignup={() => setIsSignupModalOpen(true)}
            />
            <Contact 
              onRequestFreelancer={handleOpenRequestModal} 
              onFreelancerSignup={() => setIsSignupModalOpen(true)}
            />
          </Suspense>
        </main>
        
        <Suspense fallback={null}>
          <Footer />
          
          <StickyCTA onRequestFreelancer={handleOpenRequestModal} />
          <ChatWidget onOpenRequestForm={handleOpenRequestModal} />
        </Suspense>
        
        <Suspense fallback={null}>
          <RequestFreelancerModal 
            open={isRequestModalOpen} 
            onOpenChange={setIsRequestModalOpen}
          />
          <FreelancerSignupModal 
            open={isSignupModalOpen} 
            onOpenChange={setIsSignupModalOpen} 
          />
          <CustomerPortal
            open={isCustomerPortalOpen}
            onOpenChange={setIsCustomerPortalOpen}
          />
        </Suspense>
      </div>
    </PageTransition>
  );
};

export default Index;
