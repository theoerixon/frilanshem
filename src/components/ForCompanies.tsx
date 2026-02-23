import { Shield, Clock, Star, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const benefits = [
  {
    icon: Shield,
    title: "Kvalitetsgranskade",
    description: "Alla frilansare genomgår en noggrann granskning innan de accepteras på plattformen.",
  },
  {
    icon: Clock,
    title: "Snabb matchning",
    description: "Få förslag på lämpliga frilansare inom 24 timmar efter din förfrågan.",
  },
  {
    icon: Star,
    title: "Trygg process",
    description: "Säker betalning och tydliga avtal skyddar både dig och frilansaren.",
  },
];

const trustIndicators = [
  "Nöjd kund-garanti – Fungerar inte matchningen hittar vi en ny frilansare",
  "Ingen förskottsbetalning – Betala först när du är nöjd",
  "Trygg betalning – Vi hanterar all fakturering",
];

interface ForCompaniesProps {
  onRequestFreelancer: () => void;
}

const ForCompanies = ({ onRequestFreelancer }: ForCompaniesProps) => {
  return (
    <section id="for-foretag" className="section-padding bg-background">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              För företag & privatpersoner
            </span>
            <h2 className="heading-lg mt-4 text-foreground">
              Hitta experthjälp för alla typer av projekt
            </h2>
            <p className="body-md mt-6 max-w-2xl mx-auto">
              Oavsett om du behöver en webbutvecklare, designer, copywriter eller marknadsförare 
              – vi har frilansare som kan hjälpa dig att nå dina mål.
            </p>

            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={benefit.title} 
                  className="flex flex-col items-center text-center p-6 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/50 transition-all duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -4, borderColor: "hsl(240 3% 25%)", boxShadow: "0 12px 30px -10px rgba(0,0,0,0.3)" }}
                >
                  <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                    <benefit.icon className="w-5 h-5 text-foreground" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-semibold mb-2 text-foreground">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Trust Indicators */}
            <motion.div 
              className="mt-12 bg-card/60 backdrop-blur-xl border border-border/50 rounded-2xl p-6 max-w-xl mx-auto transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.3 }}
              whileHover={{ borderColor: "hsl(240 3% 25%)", boxShadow: "0 8px 24px -8px rgba(0,0,0,0.25)" }}
            >
              <ul className="space-y-3">
                {trustIndicators.map((indicator, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm">
                    <CheckCircle className="w-5 h-5 text-foreground flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span className="text-muted-foreground">{indicator}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.button 
              onClick={onRequestFreelancer}
              className="inline-flex items-center justify-center h-12 px-6 mt-10 text-sm font-medium bg-foreground text-background rounded-full hover:bg-foreground/90 transition-all duration-200"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Kom igång idag
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ForCompanies;
