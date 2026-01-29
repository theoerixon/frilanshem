import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { memo, useEffect, useState, useRef } from "react";

const faqs = [
  {
    question: "Är det verkligen gratis att söka frilansare?",
    answer: "Ja, helt gratis för dig som kund! Du betalar ingenting för att ansöka, få matchningar eller prata med frilansare. Avgift tas bara ut när ett uppdrag genomförs (en liten provisionsavgift på slutsumman, tydligt angiven i förväg).",
  },
];

// CSS-based fade-in animation component to avoid Framer Motion reflows
const FadeInOnView = memo(({ 
  children, 
  delay = 0, 
  className = "" 
}: { 
  children: React.ReactNode; 
  delay?: number; 
  className?: string;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let observer: IntersectionObserver | null = null;
    
    const rafId = requestAnimationFrame(() => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer?.disconnect();
          }
        },
        { threshold: 0.1, rootMargin: "-50px" }
      );
      observer.observe(element);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-500 ease-out ${
        isVisible 
          ? "opacity-100 translate-y-0" 
          : "opacity-0 translate-y-5"
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
});

FadeInOnView.displayName = "FadeInOnView";

const FAQ = memo(() => {
  return (
    <section id="faq" className="section-padding bg-secondary/30">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <FadeInOnView delay={0}>
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider inline-block">
                FAQ
              </span>
            </FadeInOnView>
            <FadeInOnView delay={100}>
              <h2 className="heading-lg mt-4">
                Vanliga frågor
              </h2>
            </FadeInOnView>
            <FadeInOnView delay={200}>
              <p className="body-md mt-4">
                Hittar du inte svaret du söker? Kontakta vår kundservice eller prata med Frilanskompis nere i hörnet!
              </p>
            </FadeInOnView>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <FadeInOnView key={index} delay={300 + index * 100}>
                <AccordionItem 
                  value={`item-${index}`}
                  className="bg-background rounded-xl px-6 border border-border/50 data-[state=open]:shadow-sm data-[state=open]:border-white/20 data-[state=open]:shadow-white/5 transition-shadow duration-300"
                >
                  <AccordionTrigger className="text-left font-medium hover:no-underline py-5">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              </FadeInOnView>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
});

FAQ.displayName = "FAQ";

export default FAQ;
