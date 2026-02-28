import { useState } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import ScrollReveal from "@/components/ScrollReveal";
import { motion } from "framer-motion";
import { Handshake, Search, Shield, Star } from "lucide-react";
import Footer from "@/components/Footer";
import FreelancerSignupModal from "@/components/FreelancerSignupModal";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";
import SEO from "@/components/SEO";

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
        <SEO
          title="Om oss – Frilanshem"
          description="Frilanshem kopplar ihop företag och privatpersoner med kvalitetsgranskade frilansare i Sverige. Läs om vår vision och kärnvärden."
          canonical="/om-oss"
        />
        <Header
          onRequestFreelancer={() => setIsRequestModalOpen(true)} 
        />
      
      <main>
        {/* Hero Section */}
        <section className="pt-24 pb-10">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto text-center">
                <motion.span
                className="text-sm font-medium text-[#A1A1A6] uppercase tracking-wider"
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
                className="text-lg md:text-xl text-[#A1A1A6] mt-6 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Vi skapade Frilanshem med ett enda mål: att du aldrig ska behöva lägga tid på att leta efter rätt frilansare igen. Vi matchar dig med verifierade proffs – snabbt, tryggt och med fokus på att alla parter går ut som vinnare.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="section-padding bg-[#0F0F10]">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <ScrollReveal variant="fadeUp">
                <motion.h2
                  className="text-2xl md:text-3xl font-semibold text-[#F5F5F7] text-center mb-6 tracking-tight"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Vår vision
                </motion.h2>
                <p className="text-lg md:text-xl text-[#A1A1A6] leading-relaxed text-center">
                  Vi grundade Frilanshem för att vi själva upplevde hur tidskrävande och osäkert det var att hitta rätt kompetens. Oändliga sökningar, oseriösa anbud och oklara villkor – det var vardag. Därför byggde vi en plattform där matchningen sker åt dig och där varje uppdrag är utformat så att både kunden och frilansaren går ut som vinnare. Det är hela vår vision: en rättvis frilansmarknad där kvalitet och trygghet alltid kommer först.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* For Companies Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto">
              <ScrollReveal variant="fadeUp" delay={0.1}>
                <div className="space-y-6 text-center">
                  <motion.h2
                    className="text-2xl md:text-3xl font-semibold text-[#F5F5F7]"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    För uppdragsgivare
                  </motion.h2>
                   <p className="text-[#A1A1A6] leading-relaxed">
                    Slipp timmar av sökande och jämförande. Berätta vad du behöver – vi matchar dig direkt med handplockade, verifierade frilansare som passar just ditt projekt.
                  </p>
                  <div className="bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl p-6 space-y-3 max-w-lg mx-auto">
                    <p className="font-medium text-[#F5F5F7]">Så enkelt fungerar det:</p>
                    <ol className="space-y-2 text-[#A1A1A6]">
                      <li className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-sm font-medium">1</span>
                        <span>Du beskriver ditt projekt – vi lyssnar</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-sm font-medium">2</span>
                        <span>Vi matchar dig med de bästa kandidaterna</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-sm font-medium">3</span>
                        <span>Du väljer – projektet levereras tryggt och smidigt</span>
                      </li>
                    </ol>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* For Freelancers Section */}
        <section className="section-padding bg-[#0F0F10]">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto">
              <ScrollReveal variant="fadeUp" delay={0.1}>
                <div className="space-y-6 text-center">
                  <motion.h2
                    className="text-2xl md:text-3xl font-semibold text-[#F5F5F7]"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    För frilansare
                  </motion.h2>
                   <p className="text-[#A1A1A6] leading-relaxed">
                    Hos oss får du seriösa, välbetalda uppdrag där din kompetens verkligen värderas. Inga budkrig, inga osäkra villkor – bara rätt matchning med kunder som förstår värdet av kvalitet.
                  </p>
                  <p className="text-[#A1A1A6] leading-relaxed">
                    Vi vill att du ska gå ut som vinnare efter varje uppdrag – med rättvis ersättning, tydliga avtal och nöjda kunder som kommer tillbaka.
                  </p>
                  <div className="bg-[#1C1C1E] border border-[#2A2A2E] text-[#F5F5F7] rounded-2xl p-6 max-w-lg mx-auto">
                    <p className="font-medium">
                      Rätt matchning = bättre uppdrag, rättvis betalning och långsiktiga relationer.
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Core Values Section */}
        <section className="section-padding bg-[#0F0F10]">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <ScrollReveal variant="fadeUp">
                <motion.h2
                  className="text-2xl md:text-3xl font-semibold text-[#F5F5F7] text-center mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Våra kärnpunkter
                </motion.h2>
                <p className="text-lg text-[#A1A1A6] text-center mb-8 tracking-wide">
                  Fyra principer som genomsyrar allt vi gör – från hur vi matchar uppdrag till hur vi bygger långsiktiga relationer
                </p>
              </ScrollReveal>
              
              <div className="grid sm:grid-cols-2 gap-6">
                {coreValues.map((value, index) => (
                  <ScrollReveal key={value.title} variant="scale" delay={0.1 * index}>
                    <motion.div 
                      className="bg-background rounded-2xl p-6 flex items-start gap-4 h-full border border-border/50"
                      whileHover={{ y: -4, boxShadow: "0 20px 40px -20px rgba(255,255,255,0.1)" }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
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
            <div className="max-w-3xl mx-auto text-center">
              <ScrollReveal variant="blur">
                <p className="text-lg md:text-xl text-[#A1A1A6] leading-relaxed mb-8">
                  Frilanshem finns för att göra frilansmarknaden rättvis för alla. Oavsett om du är ett företag som behöver rätt kompetens imorgon eller en frilansare som vill ha uppdrag där dina skills värderas – vi ser till att båda parter alltid går ut som vinnare.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="fadeUp" delay={0.2}>
                <p className="text-2xl md:text-3xl font-semibold text-[#F5F5F7]">
                  Välkommen till Frilanshem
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
                <motion.h2
                  className="text-3xl md:text-4xl font-semibold mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Redo att komma igång?
                </motion.h2>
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
