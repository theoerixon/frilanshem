import { useState, lazy, Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import ScrollReveal from "@/components/ScrollReveal";
import { motion } from "framer-motion";
import { CheckCircle, Shield, Zap, Heart } from "lucide-react";

const Footer = lazy(() => import("@/components/Footer"));
const FreelancerSignupModal = lazy(() => import("@/components/FreelancerSignupModal"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));

const coreValues = [
  {
    icon: CheckCircle,
    title: "Kvalitet före kvantitet",
    description: "bara de bästa får plats"
  },
  {
    icon: Shield,
    title: "Trygghet i fokus",
    description: "säkra betalningar, tydliga avtal, inga obehagliga överraskningar"
  },
  {
    icon: Zap,
    title: "Snabbhet utan stress",
    description: "från första kontakt till start inom dagar, inte veckor"
  },
  {
    icon: Heart,
    title: "Äkta relationer",
    description: "vi bygger broar mellan människor, inte bara transaktioner"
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
        onFreelancerSignup={() => setIsSignupModalOpen(true)}
      />
      
      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto text-center">
              <motion.span
                className="text-sm font-medium text-muted-foreground uppercase tracking-wider"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                Om oss
              </motion.span>
              <motion.h1 
                className="text-4xl md:text-5xl lg:text-6xl font-bold mt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Om oss – Frilanshem
              </motion.h1>
              <motion.p 
                className="text-lg md:text-xl text-muted-foreground mt-6 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Vi är Frilanshem – Sveriges smidigaste och mest pålitliga mötesplats där kvalitetsgranskade frilansare och ambitiösa uppdragsgivare hittar varandra snabbt, tryggt och effektivt.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="section-padding bg-secondary/30">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <ScrollReveal variant="fadeUp">
                <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
                  Bakom plattformen står ett litet, passionerat team av entreprenörer, designers och tech-entusiaster som själva har jobbat som frilansare i många år. Vi vet precis hur frustrerande det kan vara att lägga timmar på att söka rätt kompetens – eller att som frilansare hamna i oseriösa uppdrag med osäkra betalningar. Därför byggde vi Frilanshem: en plats där kvalitet alltid går före kvantitet.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* For Companies Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
                <ScrollReveal variant="fadeLeft" delay={0.1}>
                  <div className="space-y-6">
                    <h2 className="text-2xl md:text-3xl font-bold">För uppdragsgivare</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Du får tillgång till en handplockad grupp av verifierade proffs inom grafisk design, UX/UI, webbutveckling, copywriting och mycket mer. Inga timslånga sökningar på Upwork eller LinkedIn.
                    </p>
                    <div className="bg-secondary/50 rounded-2xl p-6 space-y-3">
                      <p className="font-medium">Så här enkelt är det:</p>
                      <ol className="space-y-2 text-muted-foreground">
                        <li className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-gold to-gold-dark text-primary-foreground flex items-center justify-center text-sm font-medium">1</span>
                          <span>Du beskriver ditt projekt</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-gold to-gold-dark text-primary-foreground flex items-center justify-center text-sm font-medium">2</span>
                          <span>Vi matchar dig med 2–5 perfekta kandidater</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-gold to-gold-dark text-primary-foreground flex items-center justify-center text-sm font-medium">3</span>
                          <span>Du väljer → projektet levereras</span>
                        </li>
                      </ol>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      Enkelt, transparent och med fokus på resultat som överträffar förväntningarna.
                    </p>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fadeRight" delay={0.2}>
                  <div className="space-y-6">
                    <h2 className="text-2xl md:text-3xl font-bold">För frilansare</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Här slipper du tävla i race-to-the-bottom med hundratals bud på varje gig. Istället får du seriösa, välbetalda uppdrag från företag och privatpersoner som värderar kvalitet och långsiktiga relationer.
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      Vi granskar varje frilansare noga – portfolio, referenser, tidigare arbete – så att du hamnar i sammanhang där dina skills verkligen efterfrågas.
                    </p>
                    <div className="bg-gradient-to-r from-gold to-gold-light text-primary-foreground rounded-2xl p-6">
                      <p className="font-medium">
                        Bättre matchning = högre timtaxor och nöjdare kunder.
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values Section */}
        <section className="section-padding bg-secondary/30">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <ScrollReveal variant="fadeUp">
                <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
                  Våra kärnvärden
                </h2>
                <p className="text-muted-foreground text-center mb-12">
                  är desamma idag som när vi startade
                </p>
              </ScrollReveal>
              
              <div className="grid sm:grid-cols-2 gap-6">
                {coreValues.map((value, index) => (
                  <ScrollReveal key={value.title} variant="scale" delay={0.1 * index}>
                    <motion.div 
                      className="bg-background rounded-2xl p-6 flex items-start gap-4 h-full border border-border/50"
                      whileHover={{ y: -4, boxShadow: "0 20px 40px -20px rgba(212,164,24,0.2)" }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gold/15 flex items-center justify-center">
                        <value.icon className="w-6 h-6 text-gold" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{value.title}</h3>
                        <p className="text-muted-foreground text-sm mt-1">{value.description}</p>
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
                <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
                  Oavsett om du är ett växande bolag som behöver en vass UX-designer imorgon, en startup som vill ha en snygg hemsida utan att spräcka budgeten, eller en erfaren frilansare som är trött på plattformar som känns som auktionssajter – du är hemma hos oss.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="fadeUp" delay={0.2}>
                <p className="text-2xl md:text-3xl font-bold">
                  Välkommen till Frilanshem.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section-padding bg-gradient-to-br from-[#0c0c0f] via-[#0a0a0c] to-[#0c0c0f] text-foreground border-t border-gold/10">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto text-center">
              <ScrollReveal variant="slideUp">
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  Redo att komma igång?
                </h2>
                <p className="text-lg opacity-80 mb-8">
                  Oavsett om du söker en frilansare eller vill bli en del av vårt nätverk – 
                  vi finns här för att hjälpa dig.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.button 
                    onClick={() => setIsRequestModalOpen(true)}
                    className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium bg-gradient-to-r from-gold to-gold-light text-primary-foreground rounded-full hover:opacity-90 transition-all shadow-[0_4px_16px_rgba(212,164,24,0.25)]"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Ansök om frilansare
                  </motion.button>
                  <motion.button 
                    onClick={() => setIsSignupModalOpen(true)}
                    className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium border-2 border-gold text-gold rounded-full hover:bg-gold hover:text-primary-foreground transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Bli frilansare
                  </motion.button>
                </div>
              </ScrollReveal>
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

export default AboutUs;
