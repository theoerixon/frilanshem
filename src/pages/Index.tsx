import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import Hero from "@/components/Hero";

// Lazy load below-the-fold components
const HowItWorks = lazy(() => import("@/components/HowItWorks"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const FAQ = lazy(() => import("@/components/FAQ"));
const Contact = lazy(() => import("@/components/Contact"));
const Footer = lazy(() => import("@/components/Footer"));

const StickyCTA = lazy(() => import("@/components/StickyCTA"));
const ChatWidget = lazy(() => import("@/components/ChatWidget"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));
const FreelancerSignupModal = lazy(() => import("@/components/FreelancerSignupModal"));
const CustomerChatModal = lazy(() => import("@/components/CustomerChatModal"));

const Index = () => {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isCustomerChatOpen, setIsCustomerChatOpen] = useState(false);
  const [customerChatCode, setCustomerChatCode] = useState("");

  const handleOpenRequestModal = () => {
    setIsRequestModalOpen(true);
  };

  const handleOpenCustomerChat = (code?: string) => {
    if (code) setCustomerChatCode(code);
    setIsCustomerChatOpen(true);
  };

  return (
    <PageTransition>
      <div className="min-h-screen">
        <Header
        onRequestFreelancer={handleOpenRequestModal} 
        onFreelancerSignup={() => setIsSignupModalOpen(true)}
      />
      <main>
        <Hero 
          onRequestFreelancer={handleOpenRequestModal} 
          onFreelancerSignup={() => setIsSignupModalOpen(true)}
        />
        
        <Suspense fallback={null}>
          <HowItWorks onRequestFreelancer={handleOpenRequestModal} />
          <Testimonials />
          <FAQ />
          <Contact 
            onRequestFreelancer={handleOpenRequestModal} 
            onFreelancerSignup={() => setIsSignupModalOpen(true)}
          />
        </Suspense>
      </main>
      
      <Suspense fallback={null}>
        <Footer />
        
        <StickyCTA onRequestFreelancer={handleOpenRequestModal} />
        <ChatWidget 
          onOpenRequestForm={handleOpenRequestModal} 
          onOpenCustomerChat={handleOpenCustomerChat}
        />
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
        <CustomerChatModal
          open={isCustomerChatOpen}
          onOpenChange={setIsCustomerChatOpen}
          initialCode={customerChatCode}
        />
      </Suspense>
    </div>
    </PageTransition>
  );
};

export default Index;
