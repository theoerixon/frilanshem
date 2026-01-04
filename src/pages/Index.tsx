import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import ForCompanies from "@/components/ForCompanies";
import ForFreelancers from "@/components/ForFreelancers";
import Testimonials from "@/components/Testimonials";
import About from "@/components/About";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";
import FreelancerSignupModal from "@/components/FreelancerSignupModal";

const Index = () => {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Header 
        onRequestFreelancer={() => setIsRequestModalOpen(true)} 
        onFreelancerSignup={() => setIsSignupModalOpen(true)}
      />
      <main>
        <Hero 
          onRequestFreelancer={() => setIsRequestModalOpen(true)} 
          onFreelancerSignup={() => setIsSignupModalOpen(true)}
        />
        <HowItWorks />
        <ForCompanies onRequestFreelancer={() => setIsRequestModalOpen(true)} />
        <ForFreelancers onFreelancerSignup={() => setIsSignupModalOpen(true)} />
        <Testimonials />
        <About />
        <FAQ />
        <Contact 
          onRequestFreelancer={() => setIsRequestModalOpen(true)} 
          onFreelancerSignup={() => setIsSignupModalOpen(true)}
        />
      </main>
      <Footer />
      
      <RequestFreelancerModal 
        open={isRequestModalOpen} 
        onOpenChange={setIsRequestModalOpen} 
      />
      <FreelancerSignupModal 
        open={isSignupModalOpen} 
        onOpenChange={setIsSignupModalOpen} 
      />
    </div>
  );
};

export default Index;
