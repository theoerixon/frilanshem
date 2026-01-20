import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";

const faqs = [
  {
    question: "Är det verkligen gratis att söka frilansare?",
    answer: "Ja, helt gratis för dig som kund! Du betalar ingenting för att ansöka, få matchningar eller prata med frilansare. Avgift tas bara ut när ett uppdrag genomförs (en liten provisionsavgift på slutsumman, tydligt angiven i förväg).",
  },
  {
    question: "Vad kostar det när uppdraget genomförs?",
    answer: "Ingen fast avgift - vi tar en transparent provision på 8-12 % beroende på uppdragets storlek (lägre % vid större projekt). Du ser exakt kostnad innan du godkänner frilansaren. Inga dolda avgifter.",
  },
  {
    question: "Hur lång tid tar det att hitta en frilansare?",
    answer: "Oftast 1-2 arbetsdagar för de flesta uppdrag. Vid mer nischade behov (t.ex. avancerad 3D eller specifik tech-stack) kan det ta upp till 4-5 dagar. Vi jobbar snabbt för att du ska komma igång!",
  },
  {
    question: "Hur fungerar betalningen?",
    answer: "Du betalar tryggt via plattformen (kort, Swish, faktura eller banköverföring). Pengarna hålls i escrow tills du godkänner leveransen - då frigörs de till frilansaren. Full spårbarhet och moms-kvitto ingår alltid.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, transform: "translateY(20px) scale(0.98)" },
  visible: {
    opacity: 1,
    transform: "translateY(0px) scale(1)",
    transition: {
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  },
};

const FAQ = () => {
  return (
    <section id="faq" className="section-padding bg-secondary/30">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto">
          <motion.div 
            className="text-center mb-12 will-change-transform"
            initial={{ opacity: 0, transform: "translateY(30px)" }}
            whileInView={{ opacity: 1, transform: "translateY(0px)" }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <motion.span 
              className="text-sm font-medium text-muted-foreground uppercase tracking-wider inline-block will-change-transform"
              initial={{ opacity: 0, transform: "translateY(10px)" }}
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              FAQ
            </motion.span>
            <motion.h2 
              className="heading-lg mt-4 will-change-transform"
              initial={{ opacity: 0, transform: "translateY(20px)" }}
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Vanliga frågor
            </motion.h2>
            <motion.p 
              className="body-md mt-4 will-change-transform"
              initial={{ opacity: 0, transform: "translateY(20px)" }}
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              Hittar du inte svaret du söker? Kontakta vår kundservice.
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="will-change-transform"
                >
                  <AccordionItem 
                    value={`item-${index}`}
                    className="bg-background rounded-xl px-6 border border-border/50 data-[state=open]:shadow-sm data-[state=open]:border-primary/20 transition-all duration-300"
                  >
                    <AccordionTrigger className="text-left font-medium hover:no-underline py-5">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-5">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
