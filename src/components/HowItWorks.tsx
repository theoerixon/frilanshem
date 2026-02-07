import { FileText, Users, Briefcase, CheckCircle, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import TypewriterText from "./TypewriterText";
import TextFluxUnveil from "./TextFluxUnveil";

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
  },
];

interface HowItWorksProps {
  onRequestFreelancer?: () => void;
}

const HowItWorks = ({ onRequestFreelancer }: HowItWorksProps) => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const toggleStep = (index: number) => {
    setExpandedStep(expandedStep === index ? null : index);
  };

  return (
    <section id="hur-det-fungerar" ref={sectionRef} className="bg-[#050505]/90 backdrop-blur-xl border-t border-white/5">
      {/* Intro - sticky header */}
      <div className="section-padding">
        <div className="container-custom">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="heading-lg mt-4 whitespace-nowrap">
              <TypewriterText 
                text="Från ansökan till leverans" 
                delay={0.3}
                characterDelay={0.04}
              />
            </h2>
            <div className="mt-12 md:mt-20 max-w-3xl mx-auto text-center">
              <TextFluxUnveil 
                text="En enkel och trygg process där du alltid har kontroll. Avtal sker direkt mellan dig och frilansaren."
                className="text-2xl md:text-3xl lg:text-4xl text-white leading-relaxed font-medium tracking-tight"
                fullRevealDistance={400}
                initialOpacity={0.03}
                fadeDuration={0.5}
                as="p"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky scroll steps */}
      <div className="relative">
        {steps.map((step, index) => (
          <StickyStep
            key={step.title}
            step={step}
            index={index}
            totalSteps={steps.length}
            isExpanded={expandedStep === index}
            onToggle={() => toggleStep(index)}
          />
        ))}
      </div>
    </section>
  );
};

interface StickyStepProps {
  step: typeof steps[0];
  index: number;
  totalSteps: number;
  isExpanded: boolean;
  onToggle: () => void;
}

const StickyStep = ({ step, index, totalSteps, isExpanded, onToggle }: StickyStepProps) => {
  const stepRef = useRef<HTMLDivElement>(null);
  const IconComponent = step.icon;

  const { scrollYProgress } = useScroll({
    target: stepRef,
    offset: ["start end", "start 0.3"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.6, 1], [0, 0.3, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [80, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  return (
    <div
      ref={stepRef}
      className="sticky top-0 min-h-screen flex items-center justify-center py-20"
      style={{ zIndex: index + 1 }}
    >
      <motion.div
        className="container-custom w-full"
        style={{ opacity, y, scale }}
      >
        <div className="max-w-3xl mx-auto">
          <div
            className="relative bg-[#0a0a0a]/95 backdrop-blur-2xl rounded-3xl p-10 md:p-16 border border-white/10 cursor-pointer transition-colors duration-500 hover:border-white/20"
            onClick={onToggle}
            style={{
              boxShadow: "0 30px 60px -15px rgba(0,0,0,0.5), 0 0 50px rgba(255,255,255,0.03)",
            }}
          >
            {/* Step number */}
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/40 mb-8 block">
              {String(index + 1).padStart(2, "0")} / {String(totalSteps).padStart(2, "0")}
            </span>

            {/* Icon */}
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-8">
              <IconComponent className="w-7 h-7 md:w-8 md:h-8 text-white/80" strokeWidth={1.5} />
            </div>

            {/* Title */}
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-white tracking-tight mb-6">
              {step.title}
            </h3>

            {/* Description */}
            <p className="text-lg md:text-xl text-white/60 leading-relaxed max-w-2xl font-medium">
              {step.description}
            </p>

            {/* Expand toggle */}
            <div className="flex items-center gap-2 mt-8 text-white/40 text-sm font-medium">
              <span>{isExpanded ? "Dölj detaljer" : "Visa detaljer"}</span>
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <ChevronDown className="w-4 h-4" />
              </motion.div>
            </div>

            {/* Expanded details */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                  className="overflow-hidden"
                >
                  <div className="mt-8 pt-8 border-t border-white/10">
                    <ul className="space-y-4">
                      {step.details.map((detail, detailIndex) => (
                        <motion.li
                          key={detailIndex}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: detailIndex * 0.08, duration: 0.4 }}
                          className="flex items-start gap-4 text-white/50"
                        >
                          <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <CheckCircle className="w-3.5 h-3.5 text-white/60" />
                          </div>
                          <span className="text-base leading-relaxed">{detail}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default HowItWorks;
