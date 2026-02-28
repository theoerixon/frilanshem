import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { memo, useEffect, useState, useRef, forwardRef } from "react";
import { Helmet } from "react-helmet-async";
import TypewriterText from "./TypewriterText";
import SectionHeader from "./SectionHeader";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  description: string;
  faqs: FAQItem[];
}

const faqCategories: FAQCategory[] = [
  {
    title: "Allmänt",
    description: "Grundläggande frågor om Frilanshem",
    faqs: [
      {
        question: "Vad är Frilanshem?",
        answer: "Frilanshem är en SaaS-plattform (Software as a Service) som fungerar som en teknisk förmedlingstjänst. Vi kopplar samman kunder som behöver kompetens med kvalificerade frilansare. Frilanshem är inte en arbetsgivare, bemanningsföretag eller part i avtalet mellan kund och frilansare.",
      },
      {
        question: "Är Frilanshem en arbetsgivare eller bemanningsföretag?",
        answer: "Nej, Frilanshem är varken arbetsgivare eller bemanningsföretag. Vi är en teknisk plattform som underlättar matchning mellan kunder och frilansare. Alla avtal uppstår direkt mellan kund och frilansare, och Frilanshem är inte part i dessa avtal.",
      },
      {
        question: "Vad ansvarar Frilanshem för?",
        answer: "Frilanshem ansvarar för att tillhandahålla plattformen, underlätta matchning och erbjuda kundservice vid frågor. Vi ansvarar inte för uppdragets utförande, kvalitet eller eventuella tvister mellan kund och frilansare, men vi kan bistå med medling via vår kundservice.",
      },
    ],
  },
  {
    title: "För uppdragsgivare",
    description: "Information för dig som söker frilansare",
    faqs: [
      {
        question: "Hur skickar jag in ett uppdrag?",
        answer: "Du beskriver ditt projekt via vårt enkla formulär där du anger vad uppdraget gäller, när det ska utföras och din ungefärliga budget. Uppdraget blir sedan synligt för kvalificerade frilansare, och du får en notifikation när en frilansare accepterar.",
      },
      {
        question: "Hur sker avtal och betalning?",
        answer: "Avtal och betalning sker direkt mellan dig och frilansaren. Frilanshem är inte part i avtalet och hanterar inte betalningar. Fakturering får endast ske efter att uppdraget är slutfört och godkänt av dig som kund.",
      },
      {
        question: "Behöver jag betala något i förskott?",
        answer: "Nej, du ska aldrig betala i förskott. Om en frilansare begär förskottsbetalning, kontakta vår kundservice omedelbart. Betalning sker först efter att uppdraget är levererat och godkänt.",
      },
      {
        question: "Vad händer om jag inte är nöjd med resultatet?",
        answer: "Om du upplever avvikelser eller problem med leveransen, kontakta vår kundservice så hjälper vi dig. Vi kan bistå med medling, men det slutliga ansvaret för utförandet ligger hos frilansaren enligt ert avtal.",
      },
    ],
  },
  {
    title: "För frilansare",
    description: "Information för dig som är eller vill bli frilansare",
    faqs: [
      {
        question: "Är jag anställd av Frilanshem?",
        answer: "Nej, du är inte anställd av Frilanshem. Du arbetar som självständig frilansare och fakturerar kunden direkt. Frilanshem är endast en förmedlingsplattform som hjälper dig hitta uppdrag.",
      },
      {
        question: "Hur fakturerar jag kunden?",
        answer: "Du fakturerar kunden direkt efter att uppdraget är slutfört och godkänt. Fakturering får endast ske efter fullgjort och godkänt uppdrag. Du ansvarar själv för din administration och skattehantering.",
      },
      {
        question: "Vad innebär det att acceptera ett uppdrag?",
        answer: "När du accepterar ett uppdrag och kunden godkänner dig, uppstår ett bindande avtal mellan dig och kunden. Du förbinder dig då att genomföra uppdraget enligt överenskommelse. Ett uppdrag måste vara slutfört innan du kan acceptera ett nytt.",
      },
      {
        question: "Vad händer om jag blir nekad av kunden?",
        answer: "Om kunden nekar dig efter dialog återställs uppdraget och blir tillgängligt för andra frilansare. Du kan inte återta samma uppdrag som du blivit nekad på, men du kan fortsätta söka andra uppdrag.",
      },
    ],
  },
  {
    title: "Fakturering utan eget företag",
    description: "Information om hur du kan fakturera utan F-skatt",
    faqs: [
      {
        question: "Behöver jag ha eget företag eller F-skatt för att arbeta som frilansare?",
        answer: "Nej, du behöver inte ha eget företag eller F-skatt. Du kan använda ett så kallat egenanställningsföretag som hanterar all administration åt dig.",
      },
      {
        question: "Vad är ett egenanställningsföretag?",
        answer: "Ett egenanställningsföretag (t.ex. Frilans Finans eller Cool Company) är en tjänst som gör det möjligt för dig att fakturera kunder utan eget företag. De hanterar all administration, skatter och arbetsgivaravgifter åt dig.",
      },
      {
        question: "Hur fungerar egenanställning?",
        answer: "Du utför uppdraget och rapporterar dina timmar till egenanställningsföretaget. De fakturerar kunden för din räkning, drar av skatter och arbetsgivaravgifter, och betalar sedan ut din lön – skattad och klar. Under uppdragstiden är du formellt anställd av egenanställningsföretaget.",
      },
      {
        question: "Påverkar egenanställning min relation till kunden?",
        answer: "Nej, din arbetsrelation och kommunikation med kunden förblir densamma. Egenanställningen hanterar endast den administrativa delen som fakturering och skattehantering. Kunden ser dig fortfarande som frilansare de anlitat via Frilanshem.",
      },
      {
        question: "Vilka egenanställningsföretag rekommenderar ni?",
        answer: "Vi rekommenderar etablerade tjänster som Frilans Finans och Cool Company. Båda erbjuder trygg hantering av fakturering, skatter och försäkringar så att du kan fokusera på ditt arbete.",
      },
    ],
  },
];

const FadeInOnView = memo(forwardRef<HTMLDivElement, { 
  children: React.ReactNode; 
  delay?: number; 
  className?: string;
}>(({ children, delay = 0, className = "" }, forwardedRef) => {
  const [isVisible, setIsVisible] = useState(false);
  const internalRef = useRef<HTMLDivElement>(null);

  const setRefs = (node: HTMLDivElement | null) => {
    (internalRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
  };

  useEffect(() => {
    const element = internalRef.current;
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
      ref={setRefs}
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
}));

FadeInOnView.displayName = "FadeInOnView";

const FAQ = memo(() => {
  const [activeCategory, setActiveCategory] = useState(0);

  // Build FAQ structured data for Google rich results
  const allFaqs = faqCategories.flatMap(cat => cat.faqs);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": allFaqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section id="faq" className="section-padding bg-background">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <SectionHeader
            title="Vanliga frågor"
            subtitle={<>Hittar du inte svaret du söker? Prata med <span className="font-semibold text-foreground">Frilanshjälparen</span> nere i hörnet!</>}
          />

          {/* Category tabs */}
          <FadeInOnView delay={250}>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2 mb-8 max-w-lg sm:max-w-none mx-auto">
              {faqCategories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => setActiveCategory(index)}
                  className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 text-center active:scale-[0.95] ${
                    activeCategory === index
                      ? "bg-foreground text-background shadow-[0_2px_12px_rgba(255,255,255,0.1)]"
                      : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground hover:scale-[1.03]"
                  }`}
                >
                  {category.title}
                </button>
              ))}
            </div>
          </FadeInOnView>

          {/* Category description */}
          <FadeInOnView delay={300}>
            <p className="text-center text-muted-foreground mb-6">
              {faqCategories[activeCategory].description}
            </p>
          </FadeInOnView>

          {/* FAQ accordion */}
          <Accordion type="single" collapsible className="space-y-4">
            {faqCategories[activeCategory].faqs.map((faq, index) => (
              <FadeInOnView key={`${activeCategory}-${index}`} delay={350 + index * 50}>
                <AccordionItem 
                  value={`item-${activeCategory}-${index}`}
                  className="bg-card/80 backdrop-blur-xl rounded-2xl px-6 border border-border hover:border-border/80 hover:shadow-[0_4px_20px_rgba(0,0,0,0.15)] data-[state=open]:border-border data-[state=open]:shadow-[0_4px_20px_rgba(0,0,0,0.2)] transition-all duration-300"
                >
                  <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-5">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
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
