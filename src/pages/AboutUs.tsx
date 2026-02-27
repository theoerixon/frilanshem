import { useState } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import ScrollReveal from "@/components/ScrollReveal";
import { motion } from "framer-motion";
import { Handshake, Search, Shield, Star } from "lucide-react";
import Footer from "@/components/Footer";
import FreelancerSignupModal from "@/components/FreelancerSignupModal";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";

const coreValues = [
  {
    icon: Handshake,
    title: "Vinnare på båda sidor",
    description: "Varje uppdrag ska vara en vinst för både kund och frilansare – rättvis ersättning, nöjda parter"
  },
  {
    icon: Search,
    title: "Slipp leta",
    description: "Vi matchar dig med rätt kompetens direkt – du väljer, vi sköter resten"
  },
  {
    icon: Shield,
    title: "Trygghet i varje steg",
    description: "Tydliga avtal, säkra betalningar och full transparens genom hela processen"
  },
  {
    icon: Star,
    title: "Kvalitet utan kompromiss",
    description: "Bara verifierade proffs som levererar resultat i toppklass"
  }
];

const AboutUs = () => {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  return (
    <PageTransition>
      <div className="min-h-screen">
        <Header
          onRequestFreelancer={() => setIsRequestModalOpen(true)} 
        />
      
      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
                <motion.span
                className="text-sm font-medium text-[#A1A1A6] uppercase tracking-[0.2em]"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                Om oss
              </motion.span>
              <motion.h1 
                className="text-4xl md:text-5xl lg:text-6xl font-semibold text-[#F5F5F7] mt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Frilanshem
              </motion.h1>
              <motion.p 
                className="text-lg md:text-xl text-[#A1A1A6] mt-6 leading-relaxed max-w-2xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Vi matchar företag med verifierade frilansare – snabbt, tryggt och med fokus på att alla parter går ut som vinnare.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Core Values Section */}
        <section className="section-padding bg-[#0F0F10]">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <div className="grid sm:grid-cols-2 gap-6">
                {coreValues.map((value, index) => (
                  <ScrollReveal key={value.title} variant="scale" delay={0.1 * index}>
                    <motion.div 
                      className="bg-background rounded-2xl p-6 text-center flex flex-col items-center gap-4 h-full border border-border/50"
                      whileHover={{ y: -4, boxShadow: "0 20px 40px -20px rgba(255,255,255,0.1)" }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                        <value.icon className="w-6 h-6 text-[#F5F5F7]" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-[#F5F5F7]">{value.title}</h3>
                        <p className="text-[#A1A1A6] text-sm mt-1">{value.description}</p>
                      </div>
                    </motion.div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Closing Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto text-center">
              <ScrollReveal variant="fadeUp">
                <p className="text-2xl md:text-3xl font-semibold text-[#F5F5F7]">
                  Välkommen hem.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section-padding bg-gradient-to-br from-[#0F0F10] to-[#0A0A0B] text-[#F5F5F7] border-t border-[#2A2A2E]">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto text-center">
              <ScrollReveal variant="slideUp">
                <h2 className="text-3xl md:text-4xl font-semibold mb-6">
                  Redo att komma igång?
                </h2>
                <p className="text-lg text-[#A1A1A6] mb-8">
                  Oavsett om du söker en frilansare eller vill bli en del av vårt nätverk – 
                  vi finns här för att hjälpa dig.
                </p>
                <div className="flex justify-center">
                  <motion.button 
                    onClick={() => setIsRequestModalOpen(true)}
                    className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium bg-white text-black rounded-full hover:bg-white/90 transition-all shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Ansök gratis
                  </motion.button>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FreelancerSignupModal 
        open={isSignupModalOpen} 
        onOpenChange={setIsSignupModalOpen} 
      />
      <RequestFreelancerModal 
        open={isRequestModalOpen} 
        onOpenChange={setIsRequestModalOpen} 
      />
    </div>
    </PageTransition>
  );
};

export default AboutUs;
