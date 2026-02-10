import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import { CheckCircle, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import SubscriptionPlanCards from "@/components/SubscriptionPlanCards";
import TypewriterText from "@/components/TypewriterText";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Footer = lazy(() => import("@/components/Footer"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));

const benefits = [
  "Bli en del av ett nätverk med kvalitetsgranskade frilansare",
  "Få uppdrag som matchar din kompetens och erfarenhet",
  "Fokusera på det du är bäst på – vi sköter resten",
  "Bygg långsiktiga relationer med återkommande kunder",
];

const ForFreelancersPage = () => {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  return (
    <PageTransition>
      <div className="min-h-screen">
        <Header
          onRequestFreelancer={() => setIsRequestModalOpen(true)}
        />

        <main>
          {/* Hero Section */}
          <section className="pt-28 pb-16 md:pt-36 md:pb-24 bg-[#050505]/[0.97] text-foreground border-b border-white/5">
            <div className="container-custom px-5 md:px-8">
              <div className="max-w-4xl mx-auto text-center">
                <motion.span
                  className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-white/50 mb-4 md:mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  För frilansare
                </motion.span>
                <div className="mb-6 md:mb-8">
                  <TypewriterText
                    text="Bygg din karriär med Frilanshem"
                    as="h1"
                    className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight"
                    delay={0.2}
                    characterDelay={0.03}
                  />
                </div>
                <motion.p
                  className="text-base md:text-xl font-medium text-white leading-relaxed max-w-3xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.2 }}
                >
                  Välj ett abonnemang och få tillgång till spännande uppdrag från både företag och privatpersoner som söker just din kompetens.
                </motion.p>
              </div>
            </div>
          </section>

          {/* Subscription Plans Section */}
          <section className="py-16 md:py-24 bg-[#050505]/[0.97]">
            <div className="container-custom px-5 md:px-8">
              <div className="text-center mb-10 md:mb-16">
                <div className="mb-3 md:mb-4">
                  <TypewriterText
                    text="Våra abonnemang"
                    as="h2"
                    className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight"
                    characterDelay={0.04}
                  />
                </div>
                <motion.p
                  className="text-sm md:text-lg font-medium text-white leading-relaxed max-w-xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  Två enkla abonnemang – välj det som passar dig bäst.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >
                <SubscriptionPlanCards showSelectButton={false} />
              </motion.div>
            </div>
          </section>

          {/* Billing Info Section */}
          <section className="py-16 md:py-24 bg-[#0a0a0a] border-t border-white/5">
            <div className="container-custom px-5 md:px-8">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8 md:mb-10">
                  <TypewriterText
                    text="Gällande fakturering"
                    as="h2"
                    className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight"
                    characterDelay={0.04}
                  />
                </div>

                <motion.div 
                  className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5 md:p-8 mb-8 md:mb-12 backdrop-blur-sm"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="flex items-start gap-4 md:gap-5">
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="w-4 h-4 md:w-5 md:h-5 text-amber-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-amber-100 mb-2 md:mb-3 text-base md:text-lg">Viktig information om fakturering</h3>
                      <p className="text-xs md:text-sm text-amber-100/60 mb-3 md:mb-4 leading-relaxed">
                        Som frilansare på Frilanshem ansvarar du själv för att fakturera dina uppdrag
                        via ditt eget företag med F-skattsedel.
                      </p>
                      <p className="text-xs md:text-sm text-amber-100/60 leading-relaxed">
                        <strong className="text-amber-100/80">Saknar du företag eller F-skatt?</strong> Vi rekommenderar att du
                        använder en faktureringspartner.
                      </p>
                    </div>
                  </div>
                </motion.div>

                <div className="text-center mb-8 md:mb-10">
                  <TypewriterText
                    text="Det här får du som frilansare"
                    as="h2"
                    className="text-2xl md:text-4xl font-bold tracking-tight"
                    characterDelay={0.03}
                  />
                </div>
                <ul className="space-y-2.5 md:space-y-3">
                  {benefits.map((benefit, index) => (
                    <motion.li
                      key={index}
                      className="flex items-center gap-3 md:gap-4 bg-[#0f0f0f] border border-white/5 p-4 md:p-5 rounded-xl hover:border-white/10 transition-colors"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
                    >
                      <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-400" />
                      </div>
                      <span className="text-sm md:text-lg font-medium text-white/80">{benefit}</span>
                    </motion.li>
                  ))}
                </ul>

                <motion.div
                  className="mt-12 md:mt-16 text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white via-amber-100 to-white bg-clip-text text-transparent mb-6 md:mb-8 tracking-tight">
                    Börja din frilansresa idag!
                  </h3>
                  <Button 
                    asChild 
                    size="lg" 
                    className="group relative overflow-hidden bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:from-amber-500 hover:via-amber-600 hover:to-amber-500 text-black font-semibold px-8 md:px-10 py-5 md:py-6 text-sm md:text-base rounded-full shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_40px_rgba(245,158,11,0.6)] transition-all duration-300 border border-amber-300/30"
                  >
                    <Link to="/frilansare/logga-in?mode=signup">
                      <span className="relative z-10">Skapa frilansarkonto</span>
                      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                    </Link>
                  </Button>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        <Suspense fallback={null}>
          <Footer />
          <RequestFreelancerModal open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen} />
        </Suspense>
      </div>
    </PageTransition>
  );
};

export default ForFreelancersPage;
