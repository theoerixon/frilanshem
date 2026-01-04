import { FileText, Users, Briefcase, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: FileText,
    title: "Ansökan",
    description: "Beskriv ditt projekt och dina behov. Vi matchar dig med rätt kompetens.",
  },
  {
    icon: Users,
    title: "Matchning",
    description: "Vi väljer ut kvalitetsgranskade frilansare som passar ditt uppdrag.",
  },
  {
    icon: Briefcase,
    title: "Utförande",
    description: "Frilansaren arbetar nära dig för att leverera bästa möjliga resultat.",
  },
  {
    icon: CheckCircle,
    title: "Leverans",
    description: "Du godkänner resultatet och betalar tryggt via vår plattform.",
  },
];

const HowItWorks = () => {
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
              
              <div className="relative bg-background rounded-2xl p-8 hover-lift border border-border/50">
                <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                  <step.icon className="w-7 h-7 text-foreground" strokeWidth={1.5} />
                </div>
                
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Steg {index + 1}
                </span>
                
                <h3 className="text-xl font-semibold mt-2 mb-3">
                  {step.title}
                </h3>
                
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
