import { useState, lazy, Suspense } from "react";
import Header from "@/components/Header";
import { motion } from "framer-motion";

const Footer = lazy(() => import("@/components/Footer"));
const FreelancerSignupModal = lazy(() => import("@/components/FreelancerSignupModal"));
const RequestFreelancerModal = lazy(() => import("@/components/RequestFreelancerModal"));

const stats = [
  { value: "150+", label: "Frilansare" },
  { value: "500+", label: "Avslutade projekt" },
  { value: "99%", label: "Nöjda kunder" },
];

const AboutUs = () => {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Header 
        onRequestFreelancer={() => setIsRequestModalOpen(true)} 
        onFreelancerSignup={() => setIsSignupModalOpen(true)}
      />
      
      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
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
                Frilanshem – Din väg till rätt frilansare
              </motion.h1>
              <motion.p 
                className="text-lg md:text-xl text-muted-foreground mt-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Vi gör det enkelt att hitta rätt kompetens för ditt projekt.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-secondary/30">
          <div className="container-custom">
            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              {stats.map((stat, index) => (
                <motion.div 
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <div className="text-3xl md:text-4xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground mt-2">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto">
              <motion.div 
                className="prose prose-lg mx-auto"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-2xl font-bold mb-6">Vår historia</h2>
                <p className="text-muted-foreground mb-6">
                  Frilanshem grundades med en enkel vision: att göra det så smidigt som möjligt 
                  för företag att hitta rätt frilansare – och för frilansare att hitta rätt uppdrag.
                </p>
                <p className="text-muted-foreground mb-6">
                  Vi såg att marknaden var fragmenterad och att det var svårt för företag att 
                  hitta pålitliga frilansare med rätt kompetens. Samtidigt kämpade duktiga 
                  frilansare med att nå ut till seriösa kunder.
                </p>
                <p className="text-muted-foreground mb-6">
                  Därför skapade vi Frilanshem – en plattform där kvalitet går före kvantitet. 
                  Alla frilansare granskas manuellt och vi matchar företag med rätt kompetens 
                  baserat på deras specifika behov.
                </p>
              </motion.div>
              
              <motion.div 
                className="mt-16"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-2xl font-bold mb-6">Våra värderingar</h2>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-secondary/50 rounded-xl p-6">
                    <h3 className="font-semibold text-lg mb-2">Enkelhet</h3>
                    <p className="text-muted-foreground text-sm">
                      Vi gör processen så smidig som möjligt för alla parter.
                    </p>
                  </div>
                  <div className="bg-secondary/50 rounded-xl p-6">
                    <h3 className="font-semibold text-lg mb-2">Transparens</h3>
                    <p className="text-muted-foreground text-sm">
                      Tydliga villkor och öppen kommunikation i alla led.
                    </p>
                  </div>
                  <div className="bg-secondary/50 rounded-xl p-6">
                    <h3 className="font-semibold text-lg mb-2">Kvalitet</h3>
                    <p className="text-muted-foreground text-sm">
                      Endast verifierade frilansare med bevisad erfarenhet.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section-padding bg-primary text-primary-foreground">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto text-center">
              <motion.h2 
                className="text-3xl md:text-4xl font-bold mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                Redo att komma igång?
              </motion.h2>
              <motion.p 
                className="text-lg opacity-80 mb-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Oavsett om du söker en frilansare eller vill bli en del av vårt nätverk – 
                vi finns här för att hjälpa dig.
              </motion.p>
              <motion.div 
                className="flex flex-col sm:flex-row gap-4 justify-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <button 
                  onClick={() => setIsRequestModalOpen(true)}
                  className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium bg-primary-foreground text-primary rounded-full hover:opacity-90 transition-opacity"
                >
                  Ansök om frilansare
                </button>
                <button 
                  onClick={() => setIsSignupModalOpen(true)}
                  className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium border-2 border-primary-foreground rounded-full hover:bg-primary-foreground hover:text-primary transition-colors"
                >
                  Bli frilansare
                </button>
              </motion.div>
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
  );
};

export default AboutUs;
