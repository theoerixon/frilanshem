import { CheckCircle, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import TypewriterText from "./TypewriterText";
import TextFluxUnveil from "./TextFluxUnveil";
import step1Video from "@/assets/step1-icon.mp4";
import step2Video from "@/assets/step2-icon.mov";
import step3Video from "@/assets/step3-icon.mov";
import step4Video from "@/assets/step4-icon.mov";

const steps = [
  {
    icon: null,
    video: step1Video,
    title: "Ansökan",
    description: "Fyll i vårt enkla projektformulär där du tydligt anger:",
    bullets: [
      "Uppdragets innehåll och omfattning",
      "Önskad tidsplan och leveransdatum",
      "Tillgänglig budget",
    ],
    descriptionAfter: "Ditt uppdrag publiceras direkt och blir tillgängligt för relevanta konsulter och frilansare. Du notifieras i realtid när någon accepterar ditt uppdrag.",
    details: [
      "Fyll i vårt enkla formulär med information om ditt projekt",
      "Beskriv vad uppdraget gäller, önskad tidsram och budget",
      "Uppdraget publiceras och blir synligt för kvalificerade frilansare",
      "Du får notifikation via e-post när en frilansare accepterar uppdraget"
    ],
  },
  {
    icon: null,
    video: step2Video,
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
    icon: null,
    video: step3Video,
    title: "Utförande",
    description: "Samarbeta nära via chatt, möten eller telefon. Du har full kontroll över uppdragets status. Problem? Kontakta Frilanshems kundservice så hjälper vi er omgående.",
    details: [
      "Nära samarbete via plattformens chatt, möten eller telefon",
      "Du har full insyn och kontroll över uppdragets status",
      "Frilansaren ger regelbundna uppdateringar om framsteg",
      "Vid problem eller om frilansaren inte återkopplar – kontakta kundservice",
      "Vi finns tillgängliga för att hjälpa och medla vid behov"
    ],
  },
  {
    icon: null,
    video: step4Video,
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

const iconAnimations = {
  initial: { scale: 1, rotate: 0 },
  hover: { scale: 1.1, rotate: [0, -10, 10, -5, 5, 0] },
  tap: { scale: 0.95 },
};

interface HowItWorksProps {
  onRequestFreelancer?: () => void;
}

const HowItWorks = ({ onRequestFreelancer }: HowItWorksProps) => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.6", "end 0.4"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
  });

  // Calculate active step based on scroll progress
  useEffect(() => {
    const unsubscribe = smoothProgress.on("change", (value) => {
      const step = Math.min(Math.floor(value * steps.length) + 1, steps.length);
      setActiveStep(step);
    });
    return () => unsubscribe();
  }, [smoothProgress]);

  const toggleStep = (index: number) => {
    setExpandedStep(expandedStep === index ? null : index);
  };

  return (
    <section id="hur-det-fungerar" ref={sectionRef} className="section-padding bg-[#050505]/[0.97] border-t border-white/5">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="heading-lg mt-4 whitespace-nowrap">
            <TypewriterText 
              text="Från ansökan till leverans" 
              delay={0.3}
              characterDelay={0.04}
            />
          </h2>
          <div className="mt-12 md:mt-16 max-w-3xl mx-auto text-center">
            <TextFluxUnveil 
              text="En enkel och trygg process där du alltid har kontroll. Avtal sker direkt mellan dig och frilansaren."
              className="text-xl md:text-2xl lg:text-3xl text-white leading-relaxed font-medium tracking-tight"
              fullRevealDistance={400}
              initialOpacity={0.03}
              fadeDuration={0.5}
              as="p"
            />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <StepCard
              key={step.title}
              step={step}
              index={index}
              isActive={index < activeStep}
              isCurrent={index === activeStep - 1}
              isExpanded={expandedStep === index}
              isHovered={hoveredStep === index}
              onToggle={() => toggleStep(index)}
              onHoverStart={() => setHoveredStep(index)}
              onHoverEnd={() => setHoveredStep(null)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

interface StepCardProps {
  step: (typeof steps)[0];
  index: number;
  isActive: boolean;
  isCurrent: boolean;
  isExpanded: boolean;
  isHovered: boolean;
  onToggle: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

const LazyVideo = ({ src }: { src: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasLoaded = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    const video = videoRef.current;
    if (!el || !video) return;

    // Set src immediately so the browser can start fetching
    video.src = src;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!videoRef.current) return;
        if (entry.isIntersecting) {
          videoRef.current.play().catch(() => {});
        } else if (hasLoaded.current) {
          videoRef.current.pause();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);

    video.addEventListener("loadeddata", () => { hasLoaded.current = true; }, { once: true });

    return () => observer.disconnect();
  }, [src]);

  return (
    <div ref={containerRef} className="w-full h-full">
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="w-full h-full rounded-full object-cover"
      />
    </div>
  );
};

const StepCard = ({ step, index, isActive, isCurrent, isExpanded, isHovered, onToggle, onHoverStart, onHoverEnd }: StepCardProps) => {
  const IconComponent = step.icon as React.ComponentType<any> | null;

  return (
    <div className="relative group">
      <motion.div 
        className={`relative bg-[#0a0a0a] rounded-2xl p-6 md:p-8 border cursor-pointer transition-all duration-500 ${
          isActive || isCurrent
            ? "border-white/30 shadow-[0_0_30px_rgba(255,255,255,0.08)]"
            : isHovered 
              ? "border-white/20" 
              : "border-white/10"
        }`}
        onClick={onToggle}
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1, duration: 0.5 }}
        style={{
          background: isActive || isCurrent
            ? "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)"
            : undefined,
        }}
      >
        {/* Active/Current glow effect */}
        {(isActive || isCurrent) && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              background: "radial-gradient(ellipse at top, rgba(255,255,255,0.1) 0%, transparent 60%)",
            }}
          />
        )}

        <div 
          className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mb-4 md:mb-6 relative overflow-visible transition-all duration-300 ${
            isActive || isCurrent
              ? "bg-white/20 border border-white/40"
              : isHovered 
                ? "bg-white/15 border border-white/25" 
                : "bg-white/10 border border-white/20"
          }`}
          style={{
            boxShadow: isActive || isCurrent
              ? '0 0 40px rgba(255, 255, 255, 0.3), 0 0 80px rgba(255, 255, 255, 0.15), inset 0 0 20px rgba(255, 255, 255, 0.1)'
              : isHovered 
                ? '0 0 30px rgba(255, 255, 255, 0.2), 0 0 60px rgba(255, 255, 255, 0.1)'
                : '0 0 20px rgba(255, 255, 255, 0.1)'
          }}
        >
          {IconComponent ? (
            <motion.div
              initial="initial"
              animate={isHovered ? "hover" : "initial"}
              whileTap="tap"
              variants={iconAnimations}
              transition={{ duration: 0.5 }}
            >
              <IconComponent className="w-6 h-6 md:w-7 md:h-7 text-white" strokeWidth={1.5} />
            </motion.div>
          ) : step.video ? (
            <LazyVideo src={step.video} />
          ) : null}
          
          {/* Pulse ring animation */}
          <AnimatePresence>
            {(isActive || isCurrent || isHovered) && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-white/30"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </AnimatePresence>
        </div>
      
        <span className={`text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
          isActive || isCurrent ? "text-white/80" : "text-muted-foreground"
        }`}>
          Steg {index + 1}
        </span>
        
        <h3 className={`text-lg md:text-xl font-semibold mt-2 mb-3 transition-colors duration-300 ${
          isActive || isCurrent ? "text-white" : "text-foreground"
        }`}>
          {step.title}
        </h3>
        
        <p className={`text-sm leading-relaxed mb-2 transition-colors duration-300 ${
          isActive || isCurrent ? "text-white/70" : "text-muted-foreground"
        }`}>
          {step.description}
        </p>

        {step.bullets && step.bullets.length > 0 && (
          <ul className="space-y-2 mb-3">
            {step.bullets.map((bullet, i) => (
              <li key={i} className={`flex items-center gap-2.5 text-sm transition-colors duration-300 ${
                isActive || isCurrent ? "text-white/80" : "text-muted-foreground"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  isActive || isCurrent ? "bg-white/60" : "bg-white/30"
                }`} />
                <span className="tracking-tight">{bullet}</span>
              </li>
            ))}
          </ul>
        )}

        {step.descriptionAfter && (
          <p className={`text-sm leading-relaxed mb-4 transition-colors duration-300 ${
            isActive || isCurrent ? "text-white/70" : "text-muted-foreground"
          }`}>
            {step.descriptionAfter}
          </p>
        )}

        {!step.bullets && (
          <div className="mb-4" />
        )}

        <div className="flex items-center justify-center text-primary text-sm font-medium">
          <span>{isExpanded ? "Dölj detaljer" : "Visa detaljer"}</span>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 ml-1" />
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 bg-[#0a0a0a] rounded-xl p-5 md:p-6 border border-white/10">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HowItWorks;
