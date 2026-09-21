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
            className="space-y-6 text-base md:text-lg text-muted-foreground leading-relaxed tracking-tight text-center font-medium"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            style={{ lineHeight: 1.7 }}
          >
            <p>
              Att hitta rätt frilansare tar tid – oavsett om du driver företag eller är privatperson. Ändlösa sökningar, osäkra avtal och onödig väntan stjäl fokus från det som faktiskt betyder något.
            </p>
            <p>
              <span className="text-foreground font-semibold">Frilanshem</span> samlar allt på ett ställe. Du beskriver ditt behov, vi matchar dig med kvalitetsgranskade frilansare som har rätt kompetens för just ditt uppdrag. Snabbt, tryggt och professionellt.
            </p>
            <p>
              Med tydliga avtal, säker betalning och stöd i varje steg ser vi till att samarbetet fungerar – för båda parter.
            </p>
            <p className="text-foreground/80 font-semibold italic text-base md:text-lg pt-2">
              Din tid är för värdefull för att lägga på att leta.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhyFrilanshem;
