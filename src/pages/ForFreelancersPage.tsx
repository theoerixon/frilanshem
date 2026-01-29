import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import { CheckCircle, ArrowRight, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import SubscriptionPlanCards from "@/components/SubscriptionPlanCards";
import { SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Footer = lazy(() => import("@/components/Footer"));
const FreelancerSignupModal = lazy(() => import("@/components/FreelancerSignupModal"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));

const benefits = [
  "Bli en del av ett nätverk med kvalitetsgranskade frilansare",
  "Få uppdrag som matchar din kompetens och erfarenhet",
  "Trygg och säker betalning via plattformen",
  "Fokusera på det du är bäst på – vi sköter resten",
  "Bygg långsiktiga relationer med återkommande kunder",
];

const ForFreelancersPage = () => {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId>("premium");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSelectPlan = async (planId: SubscriptionPlanId) => {
    setSelectedPlan(planId);
  };

  const handleStartSubscription = async () => {
    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-subscription", {
        body: { plan: selectedPlan },
      });

      if (error || data?.error) {
        toast.error(data?.error || "Kunde inte starta prenumeration");
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      toast.error("Något gick fel. Försök igen.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen">
        <Header
          onRequestFreelancer={() => setIsRequestModalOpen(true)}
          onFreelancerSignup={() => setIsSignupModalOpen(true)}
        />

        <main>
          {/* Hero Section */}
          <section className="pt-32 pb-20 bg-gradient-to-br from-[#0c0c0f] via-[#0a0a0c] to-[#0c0c0f] text-foreground border-b border-white/10">
            <div className="container-custom">
              <div className="max-w-3xl mx-auto text-center">
                <motion.span
                  className="text-sm font-medium opacity-60 uppercase tracking-wider"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  För frilansare
                </motion.span>
                <motion.h1
                  className="text-4xl md:text-5xl lg:text-6xl font-bold mt-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  Bygg din karriär med Frilanshem
                </motion.h1>
                <motion.p
                  className="text-lg md:text-xl opacity-80 mt-6 max-w-2xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  Välj ett abonnemang och få tillgång till spännande uppdrag från företag som söker
                  just din kompetens.
                </motion.p>
              </div>
            </div>
          </section>

          {/* Subscription Plans Section */}
          <section className="section-padding">
            <div className="container-custom">
              <div className="text-center mb-12">
                <h2 className="heading-lg">Välj din plan</h2>
                <p className="body-md mt-4 text-muted-foreground">
                  Två enkla abonnemang – välj det som passar dig bäst.
                </p>
              </div>

              <SubscriptionPlanCards selectedPlan={selectedPlan} onSelectPlan={handleSelectPlan} />

              <div className="text-center mt-10">
                <motion.button
                  onClick={() => setIsSignupModalOpen(true)}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 h-14 px-8 text-base font-medium bg-white text-black rounded-full hover:bg-white/95 transition-all shadow-[0_8px_32px_rgba(255,255,255,0.2)] disabled:opacity-50"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isProcessing ? "Laddar..." : "Ansök nu"}
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </section>

          {/* Billing Info Section */}
          <section className="section-padding bg-secondary/30">
            <div className="container-custom">
              <div className="max-w-2xl mx-auto">
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-amber-100 mb-2">Viktig information om fakturering</h3>
                      <p className="text-sm text-amber-100/70 mb-4">
                        Som frilansare på Frilanshem ansvarar du själv för att fakturera dina uppdrag
                        via ditt eget företag med F-skattsedel.
                      </p>
                      <p className="text-sm text-amber-100/70">
                        <strong>Saknar du företag eller F-skatt?</strong> Vi rekommenderar att du
                        använder en faktureringspartner:
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-amber-100/70">
                        <li>
                          •{" "}
                          <a
                            href="https://frilansfinans.se"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-amber-100"
                          >
                            Frilans Finans
                          </a>
                        </li>
                        <li>
                          •{" "}
                          <a
                            href="https://coolcompany.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-amber-100"
                          >
                            Cool Company
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <h2 className="heading-lg text-center mb-8">Det här får du som frilansare</h2>
                <ul className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <motion.li
                      key={index}
                      className="flex items-start gap-4 bg-background p-5 rounded-xl"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <CheckCircle className="w-6 h-6 text-white flex-shrink-0 mt-0.5" />
                      <span className="text-lg">{benefit}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>

        <Suspense fallback={null}>
          <Footer />
          <FreelancerSignupModal open={isSignupModalOpen} onOpenChange={setIsSignupModalOpen} />
          <RequestFreelancerModal open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen} />
        </Suspense>
      </div>
    </PageTransition>
  );
};

export default ForFreelancersPage;
