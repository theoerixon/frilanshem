import { FileText, Users, Briefcase, CheckCircle, ChevronDown } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const steps = [
  {
    icon: FileText,
    title: "Ansökan",
    description: "Beskriv ditt projekt och dina behov. Vi matchar dig med rätt kompetens.",
    details: [
      "Fyll i vårt enkla formulär med information om ditt projekt",
      "Beskriv vilken typ av kompetens du söker och projektets omfattning",
      "Ange din budget och önskad tidsram för leverans",
      "Vi återkommer inom 24 timmar med förslag på lämpliga frilansare"
    ]
  },
  {
    icon: Users,
    title: "Matchning",
    description: "Vi väljer ut kvalitetsgranskade frilansare som passar ditt uppdrag.",
    details: [
      "Vi analyserar dina behov och matchar med våra verifierade frilansare",
      "Alla frilansare är noggrant kvalitetsgranskade och har bevisad erfarenhet",
      "Du får presentationer av 1-3 kandidater som passar ditt projekt",
      "Möjlighet att intervjua och välja den frilansare du känner dig tryggast med"
    ]
  },
  {
    icon: Briefcase,
    title: "Utförande",
    description: "Frilansaren arbetar nära dig för att leverera bästa möjliga resultat.",
    details: [
      "Tydlig projektplan och milstolpar sätts upp tillsammans",
      "Regelbunden kommunikation och statusuppdateringar under arbetets gång",
      "Du har full insyn i arbetsprocessen och kan ge feedback löpande",
      "Vi finns tillgängliga som stöd under hela projektets gång"
    ]
  },
  {
    icon: CheckCircle,
    title: "Leverans",
    description: "Du godkänner resultatet och betalar tryggt via vår plattform.",
    details: [
      "Frilansaren levererar enligt överenskommen tidplan",
      "Du granskar och godkänner leveransen innan betalning slutförs",
      "Trygg betalning hanteras via vår säkra plattform",
      "Möjlighet till revideringar ingår för att säkerställa din nöjdhet"
    ]
  },
];

const HowItWorks = () => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const toggleStep = (index: number) => {
    setExpandedStep(expandedStep === index ? null : index);
  };

  return (
    <section id="hur-det-fungerar" className="section-padding bg-secondary/30">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="heading-lg">Hur det fungerar</h2>
          <p className="body-md mt-4">
            Från ansökan till leverans – vi gör processen enkel och trygg för alla parter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div 
              key={step.title}
              className="relative group"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-px bg-border" />
              )}
              
              <div 
                className="relative bg-background rounded-2xl p-8 hover-lift border border-border/50 cursor-pointer transition-all"
                onClick={() => toggleStep(index)}
              >
                <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                  <step.icon className="w-7 h-7 text-foreground" strokeWidth={1.5} />
                </div>
                
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Steg {index + 1}
                </span>
                
                <h3 className="text-xl font-semibold mt-2 mb-3">
                  {step.title}
                </h3>
                
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                  {step.description}
                </p>

                <div className="flex items-center justify-center text-primary text-sm font-medium">
                  <span>{expandedStep === index ? "Dölj detaljer" : "Visa detaljer"}</span>
                  <motion.div
                    animate={{ rotate: expandedStep === index ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-4 h-4 ml-1" />
                  </motion.div>
                </div>
              </div>

              <AnimatePresence>
                {expandedStep === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 bg-background/80 backdrop-blur-sm rounded-xl p-6 border border-border/50">
                      <ul className="space-y-3">
                        {step.details.map((detail, detailIndex) => (
                          <motion.li
                            key={detailIndex}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: detailIndex * 0.1 }}
                            className="flex items-start gap-3 text-sm text-muted-foreground"
                          >
                            <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{detail}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
