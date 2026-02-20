import { motion } from "framer-motion";
import TypewriterText from "./TypewriterText";

const WhyFrilanshem = () => {
  return (
    <section className="section-padding bg-[#050505]/[0.97] border-t border-white/5">
      <div className="container-custom">
      <div className="max-w-3xl mx-auto">
          <h2 className="heading-lg text-center mb-10 md:whitespace-nowrap">
            <TypewriterText
              text="Varför vi skapade Frilanshem"
              delay={0.3}
              characterDelay={0.04}
            />
          </h2>

          <motion.div
            className="space-y-6 text-base md:text-lg text-white/70 leading-relaxed tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
          >
            <p>
              Vi vet hur det är. Oavsett om du driver företag eller är privatperson – att hitta rätt frilansare för det uppdrag du behöver hjälp med tar tid, energi och ofta fler försök än man hade tänkt sig. Plötsligt lägger du mer tid på att leta hjälp än på att faktiskt komma framåt.
            </p>
            <p>
              Det var därför vi skapade <span className="text-white font-semibold">Frilanshem</span> – en plattform där allt finns samlat på ett ställe, för både företag och privatpersoner. Inga ändlösa sökningar, inga osäkra avtal, ingen väntan. Du beskriver vad du behöver, och vi matchar dig med kvalitetsgranskade frilansare som har rätt kompetens för just ditt uppdrag.
            </p>
            <p>
              Vår vision är enkel: att göra samarbetet mellan dig och frilansare så smidigt, tryggt och professionellt som möjligt. Med tydliga avtal, säker betalning och stöd i varje steg ser vi till att båda parter alltid går ut som vinnare.
            </p>
            <p className="text-white font-medium italic text-base md:text-lg border-l-2 border-white/20 pl-4">
              Frilanshem – för att din tid är för värdefull för att lägga på att leta.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhyFrilanshem;
