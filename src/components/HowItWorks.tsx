import { FileText, Users, Briefcase, CheckCircle, ChevronDown, AlertCircle, MessageCircle, Phone, Headphones } from "lucide-react";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const steps = [
  {
    icon: FileText,
    title: "Ansökan",
    description: "Beskriv ditt projekt via ett enkelt formulär – vad behöver du, när ska det utföras och vilken budget har du? Uppdraget blir synligt för frilansare och du notifieras när någon accepterar.",
    details: [
      "Fyll i vårt enkla formulär med information om ditt projekt",
      "Beskriv vad uppdraget gäller, önskad tidsram och budget",
      "Uppdraget publiceras och blir synligt för kvalificerade frilansare",
      "Du får notifikation via e-post när en frilansare accepterar uppdraget"
    ],
    iconColor: "text-white",
    iconBg: "bg-white/10 border border-white/20",
    iconBgHover: "bg-white/20 border border-white/30",
  },
  {
    icon: Users,
    title: "Matchning",
    description: "Efter att frilansaren accepterat kan ni föra dialog via chatt eller telefon. Du godkänner eller nekar frilansaren – om båda godkänner uppstår ett bindande avtal.",
    details: [
      "Frilansaren accepterar ditt uppdrag och ni startar en dialog",
      "Kommunicera via chatt eller telefon för att diskutera detaljer",
      "Du kan godkänna eller neka frilansaren efter dialogen",
      "Om du nekar återställs uppdraget – frilansaren kan inte återta det",
      "När båda parter godkänner uppstår ett bindande avtal"
    ],
    iconColor: "text-white",
    iconBg: "bg-white/10 border border-white/20",
    iconBgHover: "bg-white/20 border border-white/30",
  },
  {
    icon: Briefcase,
    title: "Utförande",
    description: "Samarbeta nära via chatt, möten eller telefon. Du har full kontroll över uppdragets status. Problem? Kontakta Frilanshems kundservice så hjälper vi omgående.",
    details: [
      "Nära samarbete via plattformens chatt, möten eller telefon",
      "Du har full insyn och kontroll över uppdragets status",
      "Frilansaren ger regelbundna uppdateringar om framsteg",
      "Vid problem eller om frilansaren inte återkopplar – kontakta kundservice",
      "Vi finns tillgängliga för att hjälpa och medla vid behov"
    ],
    iconColor: "text-white",
    iconBg: "bg-white/10 border border-white/20",
    iconBgHover: "bg-white/20 border border-white/30",
    alert: {
      icon: Headphones,
      text: "Problem? Kontakta vår kundservice omgående – vi hjälper dig!"
    }
  },
  {
    icon: CheckCircle,
    title: "Leverans",
    description: "Frilansaren levererar enligt överenskommen tidplan. Du granskar och godkänner resultatet. Fakturering sker först efter slutfört och godkänt uppdrag – aldrig förskott.",
    details: [
      "Frilansaren levererar enligt överenskommen tidplan",
      "Du granskar och godkänner resultatet",
      "Fakturering får endast ske efter slutfört och godkänt uppdrag",
      "Du ska aldrig betala i förskott – kontakta kundservice om det begärs",
      "Vid avvikelser efter betalning – kontakta vår kundservice"
    ],
    iconColor: "text-white",
    iconBg: "bg-white/10 border border-white/20",
    iconBgHover: "bg-white/20 border border-white/30",
    alert: {
      icon: AlertCircle,
      text: "Begärs förskottsbetalning? Kontakta kundservice direkt!"
    }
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
    <section id="hur-det-fungerar" className="section-padding bg-background/70 backdrop-blur-md">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.span
            className="text-sm font-medium text-muted-foreground uppercase tracking-wider"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Så fungerar Frilanshem
          </motion.span>
          <motion.h2 
            className="heading-lg mt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Från ansökan till leverans
          </motion.h2>
          <motion.p 
            className="body-md mt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            En enkel och trygg process där du alltid har kontroll. Avtal sker direkt mellan dig och frilansaren.
          </motion.p>

          {/* Progress Indicator */}
          <motion.div 
            className="flex items-center justify-center gap-3 mt-8"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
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
                    className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 relative overflow-visible transition-all duration-300 ${
                      hoveredStep === index ? step.iconBgHover : step.iconBg
                    }`}
                    style={{
                      boxShadow: hoveredStep === index 
                        ? '0 0 30px rgba(255, 255, 255, 0.3), 0 0 60px rgba(255, 255, 255, 0.15), inset 0 0 20px rgba(255, 255, 255, 0.1)'
                        : '0 0 20px rgba(255, 255, 255, 0.15), 0 0 40px rgba(255, 255, 255, 0.08)'
                    }}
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
                          className="absolute inset-0 rounded-full border-2 border-white/30"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1.4, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.8, repeat: Infinity }}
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
                              <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <CheckCircle className="w-3.5 h-3.5 text-white" />
                              </div>
                              <span>{detail}</span>
                            </motion.li>
                          ))}
                        </ul>
                        
                        {/* Alert box for specific steps */}
                        {step.alert && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-3"
                          >
                            <step.alert.icon className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-amber-500">{step.alert.text}</span>
                          </motion.div>
                        )}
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
