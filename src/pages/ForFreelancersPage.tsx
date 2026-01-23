import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import { UserCheck, TrendingUp, Wallet, CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const Footer = lazy(() => import("@/components/Footer"));
const FreelancerSignupModal = lazy(() => import("@/components/FreelancerSignupModal"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));

const perks = [
  {
    icon: UserCheck,
    title: "Manuell granskning",
    description: "Alla konton granskas manuellt för att säkerställa kvalitet på plattformen.",
  },
  {
    icon: TrendingUp,
    title: "Fler uppdrag",
    description: "Få tillgång till uppdrag från företag och privatpersoner som söker din kompetens.",
  },
  {
    icon: Wallet,
    title: "Säker betalning",
    description: "Vi hanterar fakturering och säkerställer att du får betalt i tid.",
  },
];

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

  return (
    <PageTransition>
      <div className="min-h-screen">
        <Header
        onRequestFreelancer={() => setIsRequestModalOpen(true)} 
        onFreelancerSignup={() => setIsSignupModalOpen(true)}
      />
      
      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20 bg-gradient-to-br from-[#0c0c0f] via-[#0a0a0c] to-[#0c0c0f] text-foreground border-b border-gold/10">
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
                Ansök om att bli en del av vårt nätverk och få tillgång till spännande uppdrag 
                från företag som söker just din kompetens.
              </motion.p>
              <motion.button
                onClick={() => setIsSignupModalOpen(true)}
                className="inline-flex items-center gap-2 h-14 px-8 mt-8 text-base font-medium bg-gradient-to-r from-gold to-gold-light text-primary-foreground rounded-full hover:opacity-90 transition-all shadow-[0_8px_32px_rgba(212,164,24,0.3)]"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                Ansök nu
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </section>

        {/* Perks Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="text-center mb-12">
              <h2 className="heading-lg">Varför Frilanshem?</h2>
              <p className="body-md mt-4 text-muted-foreground">
                Vi gör det enkelt för dig att fokusera på det du gör bäst.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {perks.map((perk, index) => (
                <motion.div 
                  key={perk.title}
                  className="bg-secondary/50 rounded-2xl p-8 text-center hover-lift"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <perk.icon className="w-10 h-10 mx-auto mb-4 text-primary" strokeWidth={1.5} />
                  <h3 className="text-xl font-semibold mb-2">{perk.title}</h3>
                  <p className="text-muted-foreground">{perk.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="section-padding bg-secondary/30">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto">
              <h2 className="heading-lg text-center mb-12">Det här får du som frilansare</h2>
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
                    <CheckCircle className="w-6 h-6 text-gold flex-shrink-0 mt-0.5" />
                    <span className="text-lg">{benefit}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Process Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="heading-lg mb-8">Så här blir du en del av Frilanshem</h2>
              
              <div className="space-y-6">
                <motion.div
                  className="bg-secondary/50 rounded-xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-gold to-gold-dark text-primary-foreground font-bold mb-4">1</span>
                  <h3 className="font-semibold text-lg mb-2">Fyll i din ansökan</h3>
                  <p className="text-muted-foreground">Berätta om din erfarenhet, kompetens och bifoga din portfolio.</p>
                </motion.div>
                
                <motion.div
                  className="bg-secondary/50 rounded-xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-gold to-gold-dark text-primary-foreground font-bold mb-4">2</span>
                  <h3 className="font-semibold text-lg mb-2">Vi granskar din profil</h3>
                  <p className="text-muted-foreground">Inom 3-5 arbetsdagar granskar vi din ansökan och portfolio.</p>
                </motion.div>
                
                <motion.div
                  className="bg-secondary/50 rounded-xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-gold to-gold-dark text-primary-foreground font-bold mb-4">3</span>
                  <h3 className="font-semibold text-lg mb-2">Börja ta emot uppdrag</h3>
                  <p className="text-muted-foreground">När du är godkänd får du tillgång till plattformen och uppdrag som matchar din kompetens.</p>
                </motion.div>
              </div>
              
              <motion.button
                onClick={() => setIsSignupModalOpen(true)}
                className="inline-flex items-center gap-2 h-12 px-6 mt-10 text-sm font-medium bg-gradient-to-r from-gold to-gold-light text-primary-foreground rounded-full hover:opacity-90 transition-all shadow-[0_4px_16px_rgba(212,164,24,0.25)]"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                Ansök nu
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </section>
      </main>

      <Suspense fallback={null}>
        <Footer />
        <FreelancerSignupModal 
          open={isSignupModalOpen} 
          onOpenChange={setIsSignupModalOpen} 
        />
        <RequestFreelancerModal 
          open={isRequestModalOpen} 
          onOpenChange={setIsRequestModalOpen} 
        />
      </Suspense>
    </div>
    </PageTransition>
  );
};

export default ForFreelancersPage;
