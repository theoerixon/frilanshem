import { Shield, Clock, Star } from "lucide-react";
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

interface ForCompaniesProps {
  onRequestFreelancer: () => void;
}

const ForCompanies = ({ onRequestFreelancer }: ForCompaniesProps) => {
  return (
    <section id="for-foretag" className="section-padding">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              För företag & privatpersoner
            </span>
            <h2 className="heading-lg mt-4">
              Hitta experthjälp för alla typer av projekt
            </h2>
            <p className="body-md mt-6">
              Oavsett om du behöver en webbutvecklare, designer, copywriter eller marknadsförare 
              – vi har frilansare som kan hjälpa dig att nå dina mål.
            </p>

            <div className="mt-10 space-y-6">
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={benefit.title} 
                  className="flex gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                    <benefit.icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground">{benefit.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button 
              onClick={onRequestFreelancer}
              className="inline-flex items-center justify-center h-12 px-6 mt-10 text-sm font-medium bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity hover-lift"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              Kom igång idag
            </motion.button>
          </motion.div>

          <motion.div 
            className="relative"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          >
            <div className="aspect-square rounded-3xl bg-secondary/50 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-background/20 to-transparent" />
              <div className="absolute inset-8 rounded-2xl bg-background shadow-2xl p-8 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-full bg-secondary mb-6" />
                  <div className="h-4 w-3/4 bg-secondary rounded mb-3" />
                  <div className="h-4 w-1/2 bg-secondary/70 rounded" />
                </div>
                <div className="flex gap-3">
                  <div className="h-10 flex-1 bg-primary rounded-full" />
                  <div className="h-10 flex-1 bg-secondary rounded-full" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ForCompanies;
