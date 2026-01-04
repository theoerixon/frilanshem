import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Hur lång tid tar det att hitta en frilansare?",
    answer: "Vanligtvis får du förslag på lämpliga frilansare inom 24-48 timmar efter att du skickat in din förfrågan. För mer specialiserade uppdrag kan det ta något längre.",
  },
  {
    question: "Vad kostar det att använda Frilanshem?",
    answer: "Det är helt gratis att skicka in en förfrågan och få förslag på frilansare. Vi tar en liten serviceavgift när uppdraget genomförs.",
  },
  {
    question: "Hur granskas frilansarna?",
    answer: "Alla frilansare genomgår en manuell granskning där vi kontrollerar portfolio, erfarenhet och referenser. Vi accepterar endast frilansare som uppfyller våra kvalitetskrav.",
  },
  {
    question: "Hur fungerar betalningen?",
    answer: "All betalning sker tryggt via vår plattform. Du betalar först när du godkänt leveransen. Vi hanterar fakturering så att allt blir enkelt för båda parter.",
  },
  {
    question: "Kan jag som frilansare ansöka om att gå med?",
    answer: "Absolut! Klicka på 'Bli frilansare' och fyll i din ansökan. Vi granskar alla ansökningar manuellt och återkommer inom 3-5 arbetsdagar.",
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="section-padding bg-secondary/30">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="heading-lg">Vanliga frågor</h2>
            <p className="body-md mt-4">
              Hittar du inte svaret du söker? Kontakta vår kundservice.
            </p>
          </motion.div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <AccordionItem 
                  value={`item-${index}`}
                  className="bg-background rounded-xl px-6 border border-border/50 data-[state=open]:shadow-sm"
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
        </div>
      </div>
    </section>
  );
};

export default FAQ;
