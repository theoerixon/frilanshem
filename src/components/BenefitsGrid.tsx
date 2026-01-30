import { motion } from "framer-motion";
import { memo } from "react";
import { Shield, Zap, Users, Clock, BadgeCheck, HeartHandshake } from "lucide-react";

const benefits = [
  {
    icon: Shield,
    title: "Trygg matchning",
    description: "Alla frilansare är verifierade och kvalitetssäkrade innan de blir tillgängliga på plattformen.",
  },
  {
    icon: Zap,
    title: "Snabb process",
    description: "Från ansökan till matchning på under 48 timmar. Vi värderar din tid.",
  },
  {
    icon: Users,
    title: "Expertis inom alla områden",
    description: "Fotografer, utvecklare, designers, copywriters och mycket mer.",
  },
  {
    icon: Clock,
    title: "Flexibla uppdrag",
    description: "Korta eller långa projekt – du bestämmer omfattningen och tidsramen.",
  },
  {
    icon: BadgeCheck,
    title: "Kvalitetsgaranti",
    description: "Vi står bakom våra frilansare. Inte nöjd? Vi hjälper dig hitta rätt.",
  },
  {
    icon: HeartHandshake,
    title: "Personlig service",
    description: "Dedikerad kundservice som hjälper dig genom hela processen.",
  },
];

const BenefitsGrid = memo(() => {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Fördelar
          </span>
          <h2 className="heading-lg mt-4">
            Varför välja Frilanshem?
          </h2>
          <p className="body-md mt-4 max-w-2xl mx-auto">
            Vi gör det enkelt att hitta och arbeta med de bästa frilansarna i Sverige
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="group glass-card p-8 rounded-2xl"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-6 group-hover:bg-white/20 transition-colors">
                  <Icon className="w-7 h-7 text-foreground" strokeWidth={1.5} />
                </div>
                
                <h3 className="text-xl font-semibold mb-3 text-foreground">
                  {benefit.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
});

BenefitsGrid.displayName = "BenefitsGrid";

export default BenefitsGrid;
