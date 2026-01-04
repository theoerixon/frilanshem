import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import ForCompanies from "@/components/ForCompanies";
import ForFreelancers from "@/components/ForFreelancers";
import About from "@/components/About";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";

const Index = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Header onRequestFreelancer={() => setIsModalOpen(true)} />
      <main>
        <Hero onRequestFreelancer={() => setIsModalOpen(true)} />
        <HowItWorks />
        <ForCompanies onRequestFreelancer={() => setIsModalOpen(true)} />
        <ForFreelancers />
        <About />
        <FAQ />
        <Contact onRequestFreelancer={() => setIsModalOpen(true)} />
      </main>
      <Footer />
      
      <RequestFreelancerModal 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
      />
    </div>
  );
};

export default Index;
