import { useState, lazy, Suspense } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";

// Lazy load below-the-fold components
const FreelancerCategories = lazy(() => import("@/components/FreelancerCategories"));
const HowItWorks = lazy(() => import("@/components/HowItWorks"));
const ForCompanies = lazy(() => import("@/components/ForCompanies"));
const ForFreelancers = lazy(() => import("@/components/ForFreelancers"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const About = lazy(() => import("@/components/About"));
const FAQ = lazy(() => import("@/components/FAQ"));
const Contact = lazy(() => import("@/components/Contact"));
const Footer = lazy(() => import("@/components/Footer"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));
const FreelancerSignupModal = lazy(() => import("@/components/FreelancerSignupModal"));

const Index = () => {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [prefilledCategory, setPrefilledCategory] = useState<string | undefined>();

  const handleCategoryClick = (categoryValue: string) => {
    setPrefilledCategory(categoryValue);
    setIsRequestModalOpen(true);
  };

  const handleOpenRequestModal = () => {
    setPrefilledCategory(undefined);
    setIsRequestModalOpen(true);
  };

  return (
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
          <FreelancerCategories onCategoryClick={handleCategoryClick} />
          <HowItWorks />
          <ForCompanies onRequestFreelancer={handleOpenRequestModal} />
          <ForFreelancers onFreelancerSignup={() => setIsSignupModalOpen(true)} />
          <Testimonials />
          <About />
          <FAQ />
          <Contact 
            onRequestFreelancer={handleOpenRequestModal} 
            onFreelancerSignup={() => setIsSignupModalOpen(true)}
          />
        </Suspense>
      </main>
      
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
      
      <Suspense fallback={null}>
        <RequestFreelancerModal 
          open={isRequestModalOpen} 
          onOpenChange={setIsRequestModalOpen}
          prefilledCategory={prefilledCategory}
        />
        <FreelancerSignupModal 
          open={isSignupModalOpen} 
          onOpenChange={setIsSignupModalOpen} 
        />
      </Suspense>
    </div>
  );
};

export default Index;
