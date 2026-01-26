import { FileText, Users, Briefcase, CheckCircle, ChevronDown } from "lucide-react";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const steps = [
  {
    icon: FileText,
    title: "Ansökan",
    description: "Berätta om ditt projekt i ett enkelt formulär - vad behöver du, när och vilken budget? Vi analyserar dina behov och matchar dig med de frilansare som passar bäst. Inga felaktiga förslag - bara relevanta proffs.",
    details: [
      "Fyll i vårt enkla formulär med information om ditt projekt",
      "Beskriv vilken typ av kompetens du söker och projektets omfattning",
      "Ange din budget och önskad tidsram för leverans",
      "Vi återkommer inom 24 timmar med förslag på lämpliga frilansare"
    ],
    iconColor: "text-blue-400",
    iconBg: "bg-blue-500/10",
    iconBgHover: "bg-blue-500/20",
  },
  {
    icon: Users,
    title: "Matchning",
    description: "Vi väljer ut 2-4 kvalitetssäkrade frilansare som har rätt erfarenhet och tillgänglighet. Du får deras profiler, portfolio och timpris direkt - välj den du gillar bäst eller be om fler alternativ.",
    details: [
      "Vi analyserar dina behov och matchar med våra verifierade frilansare",
      "Alla frilansare är noggrant kvalitetsgranskade och har bevisad erfarenhet",
      "Du får presentationer av 1-3 kandidater som passar ditt projekt",
      "Möjlighet att intervjua och välja den frilansare du känner dig tryggast med"
    ],
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/10",
    iconBgHover: "bg-purple-500/20",
  },
  {
    icon: Briefcase,
    title: "Utförande",
    description: "Ni samarbetar nära via chatt, filer och möten i plattformen. Frilansaren levererar regelbundna uppdateringar så du alltid känner kontroll. Behöver ni justera? Inga problem - vi stöttar er hela vägen.",
    details: [
      "Tydlig projektplan och milstolpar sätts upp tillsammans",
      "Regelbunden kommunikation och statusuppdateringar under arbetets gång",
      "Du har full insyn i arbetsprocessen och kan ge feedback löpande",
      "Vi finns tillgängliga som stöd under hela projektets gång"
    ],
    iconColor: "text-amber-400",
    iconBg: "bg-amber-500/10",
    iconBgHover: "bg-amber-500/20",
  },
  {
    icon: CheckCircle,
    title: "Leverans",
    description: "Du granskar och godkänner resultatet. När du är 100 % nöjd frigörs betalningen tryggt via oss (ingen risk för förskottsbetalning till okänd part). Alla parter får tydlig faktura och kvitto.",
    details: [
      "Frilansaren levererar enligt överenskommen tidplan",
      "Du granskar och godkänner leveransen innan betalning slutförs",
      "Trygg betalning hanteras via vår säkra plattform",
      "Möjlighet till revideringar ingår för att säkerställa din nöjdhet"
    ],
    iconColor: "text-emerald-400",
    iconBg: "bg-emerald-500/10",
    iconBgHover: "bg-emerald-500/20",
  },
];

const iconAnimations = {
  initial: { scale: 1, rotate: 0 },
  hover: { scale: 1.1, rotate: [0, -10, 10, -5, 5, 0] },
  tap: { scale: 0.95 },
};

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: index * 0.15,
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  }),
};

interface HowItWorksProps {
  onRequestFreelancer?: () => void;
}

const HowItWorks = ({ onRequestFreelancer }: HowItWorksProps) => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  const toggleStep = (index: number) => {
    setExpandedStep(expandedStep === index ? null : index);
  };

  const handleIndicatorClick = (index: number) => {
    setExpandedStep(expandedStep === index ? null : index);
    
    // Scroll to the step card
    if (stepRefs.current[index]) {
      stepRefs.current[index]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  return (
    <section id="hur-det-fungerar" className="section-padding bg-secondary/30">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.h2 
            className="heading-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Hur det fungerar
          </motion.h2>
          <motion.p 
            className="body-md mt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Från ansökan till leverans – vi gör processen enkel och trygg för alla parter.
          </motion.p>

          {/* Progress Indicator */}
          <motion.div 
            className="flex items-center justify-center gap-3 mt-8"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {steps.map((step, index) => (
              <button
                key={step.title}
                onClick={() => handleIndicatorClick(index)}
                className="flex items-center gap-2 group/indicator"
              >
                <motion.div 
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                    expandedStep === index 
                      ? "border-primary bg-primary/10" 
                      : "border-border bg-background hover:border-primary/50"
                  }`}
                  animate={expandedStep === index ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  <span className={`text-sm font-semibold transition-colors ${
                    expandedStep === index ? "text-primary" : "text-muted-foreground group-hover/indicator:text-foreground"
                  }`}>
                    {index + 1}
                  </span>
                  
                  {/* Active indicator ring */}
                  <AnimatePresence>
                    {expandedStep === index && (
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-primary"
                        initial={{ scale: 1, opacity: 1 }}
                        animate={{ scale: 1.4, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
                
                {/* Connector line between indicators */}
                {index < steps.length - 1 && (
                  <div className="hidden sm:block w-8 h-0.5 bg-border relative overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-primary"
                      initial={{ width: "0%" }}
                      animate={{ 
                        width: expandedStep !== null && expandedStep > index ? "100%" : "0%" 
                      }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}
              </button>
            ))}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <motion.div 
                key={step.title}
                ref={(el) => { stepRefs.current[index] = el; }}
                className="relative group"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={index}
              >
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <motion.div 
                    className="hidden lg:block absolute top-10 left-[60%] w-full h-px bg-border"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15 + 0.3, duration: 0.5 }}
                    style={{ originX: 0 }}
                  />
                )}
                
                <motion.div 
                  className={`relative bg-background rounded-2xl p-8 hover-lift border cursor-pointer transition-colors ${
                    hoveredStep === index ? "border-primary/30" : "border-border/50"
                  }`}
                  onClick={() => toggleStep(index)}
                  onHoverStart={() => setHoveredStep(index)}
                  onHoverEnd={() => setHoveredStep(null)}
                >
                  <div 
                    className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 relative overflow-hidden transition-colors duration-300 ${
                      hoveredStep === index ? step.iconBgHover : step.iconBg
                    }`}
                  >
                    <motion.div
                      initial="initial"
                      animate={hoveredStep === index ? "hover" : "initial"}
                      whileTap="tap"
                      variants={iconAnimations}
                      transition={{ duration: 0.5 }}
                    >
                      <IconComponent className={`w-7 h-7 ${step.iconColor}`} strokeWidth={1.5} />
                    </motion.div>
                    
                    {/* Pulse ring animation on hover */}
                    <AnimatePresence>
                      {hoveredStep === index && (
                        <motion.div
                          className={`absolute inset-0 rounded-full border-2 ${step.iconColor.replace('text-', 'border-')}/30`}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1.3, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.6, repeat: Infinity }}
                        />
                      )}
                    </AnimatePresence>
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
                </motion.div>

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
                              <CheckCircle className={`w-4 h-4 ${step.iconColor} mt-0.5 flex-shrink-0`} />
                              <span>{detail}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;
