
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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

const FAQ = () => {
  return (
    <section id="faq" className="section-padding bg-secondary/30">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="heading-lg">Vanliga frågor</h2>
            <p className="body-md mt-4">
              Hittar du inte svaret du söker? Kontakta vår kundservice.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index}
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
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
