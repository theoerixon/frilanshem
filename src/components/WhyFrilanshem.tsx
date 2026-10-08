import { motion } from "framer-motion";
import TypewriterText from "./TypewriterText";

const WhyFrilanshem = () => {
  return (
    <section className="section-padding bg-background">
      <div className="container-custom">
      <div className="max-w-3xl mx-auto">
          <h2 className="heading-lg text-center text-foreground mb-10 md:whitespace-nowrap">
            <TypewriterText
              text="Varför Frilanshem?"
              delay={0.3}
              characterDelay={0.04}
            />
          </h2>

          <motion.div
            className="max-w-2xl mx-auto space-y-5 text-center tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-lg md:text-xl text-foreground font-semibold leading-snug">
              Att hitta rätt kompetens ska inte ta veckor av sökande, osäkra avtal och krångel.
            </p>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              Beskriv ditt uppdrag så matchas du med rätt frilansare i Sverige. Ni har direktkontakt, tydliga ramar från start och du godkänner alltid leveransen innan betalning.
            </p>
            <p className="text-sm md:text-base text-foreground/80 font-medium pt-2">
              Enkelt, tryggt och helt utan startavgifter.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhyFrilanshem;
