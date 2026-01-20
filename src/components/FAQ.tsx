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
    answer: "Ja! Det är helt kostnadsfritt att skicka in en förfrågan och få förslag på frilansare. Du betalar ingenting förrän uppdraget är genomfört och du är nöjd med resultatet.",
  },
  {
    question: "Vad kostar det när uppdraget genomförs?",
    answer: "Vid genomfört uppdrag tillkommer en serviceavgift som täcker matchning, administration och trygg betalningshantering. Avgiften varierar beroende på uppdragets omfattning och diskuteras alltid innan uppdraget påbörjas.",
  },
  {
    question: "Hur lång tid tar det att hitta en frilansare?",
    answer: "Vanligtvis får du förslag på lämpliga frilansare inom 24 timmar efter att du skickat in din förfrågan.",
  },
  {
    question: "Hur fungerar betalningen?",
    answer: "All betalning sker tryggt via vår plattform. Du betalar först när du godkänt leveransen – ingen förskottsbetalning krävs.",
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
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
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
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <motion.span 
              className="text-sm font-medium text-muted-foreground uppercase tracking-wider inline-block"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              FAQ
            </motion.span>
            <motion.h2 
              className="heading-lg mt-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Vanliga frågor
            </motion.h2>
            <motion.p 
              className="body-md mt-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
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
