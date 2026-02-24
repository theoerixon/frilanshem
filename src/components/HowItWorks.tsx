import { useState, useRef, useEffect, forwardRef } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import TypewriterText from "./TypewriterText";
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
  },
  {
    icon: null,
    video: step2Video,
    title: "Matchning",
    description: "Efter frilansarens acceptans möjliggörs professionell dialog via chatt eller telefon. Ni godkänner eller avböjer – vid ömsesidig bekräftelse etableras ett bindande uppdragsavtal med omedelbar verkan.",
  },
  {
    icon: null,
    video: step3Video,
    title: "Utförande",
    description: "Samarbeta sömlöst via chatt, video- eller telefonmöten – alltid med er i centrum. Full kontroll över uppdragets alla faser ligger i era händer. Vid minsta behov av stöd når ni Frilanshems prioriterade support inom kortast möjliga tid – vi finns där för att ni ska kunna fokusera på resultatet.",
  },
  {
    icon: null,
    video: step4Video,
    title: "Leverans",
    description: "Leverans sker enligt avtalad tidsplan. Ni kvalitetssäkrar och godkänner resultatet. Fakturering och utbetalning aktiveras uteslutande efter ert godkännande – ingen förskottsbetalning förekommer.",
    descriptionAfter: "Trygghet och transparens i varje steg.",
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

  useEffect(() => {
    const unsubscribe = smoothProgress.on("change", (value) => {
      const step = Math.min(Math.floor(value * steps.length) + 1, steps.length);
      setActiveStep(step);
    });
    return () => unsubscribe();
  }, [smoothProgress]);

  return (
    <section id="hur-det-fungerar" ref={sectionRef} className="section-padding bg-background">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="heading-lg text-foreground whitespace-nowrap">
            <TypewriterText 
              text="Från ansökan till leverans" 
              delay={0.3}
              characterDelay={0.04}
            />
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed font-normal tracking-tight">
            En enkel och trygg process där du alltid har kontroll. Avtal sker direkt mellan dig och frilansaren.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <StepCard
              key={step.title}
              step={step}
              index={index}
              isActive={index < activeStep}
              isCurrent={index === activeStep - 1}
              isHovered={hoveredStep === index}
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
  isHovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

const LazyVideo = forwardRef<HTMLDivElement, { src: string; fallbackIndex: number }>(({ src, fallbackIndex }, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const hasLoaded = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    const video = videoRef.current;
    if (!el || !video || failed) return;

    video.src = src;

    const onError = () => setFailed(true);
    video.addEventListener("error", onError);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!videoRef.current) return;
        if (entry.isIntersecting) {
          videoRef.current.play().catch(() => setFailed(true));
        } else if (hasLoaded.current) {
          videoRef.current.pause();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);

    video.addEventListener("loadeddata", () => { hasLoaded.current = true; }, { once: true });

    return () => {
      observer.disconnect();
      video.removeEventListener("error", onError);
    };
  }, [src, failed]);

  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-lg font-bold text-foreground">{fallbackIndex}</span>
      </div>
    );
  }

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
});
LazyVideo.displayName = "LazyVideo";

const StepCard = ({ step, index, isActive, isCurrent, isHovered, onHoverStart, onHoverEnd }: StepCardProps) => {
  const IconComponent = step.icon as React.ComponentType<any> | null;

  return (
    <div className="relative group">
      <motion.div 
        className={`relative bg-card/80 backdrop-blur-xl rounded-2xl p-6 md:p-8 border cursor-pointer transition-all duration-500 ${
          isActive || isCurrent
            ? "border-border shadow-[0_0_40px_rgba(255,255,255,0.04)]"
            : isHovered 
              ? "border-border/80" 
              : "border-border/50"
        }`}
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1, duration: 0.5 }}
      >
        <div 
          className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mb-4 md:mb-6 relative overflow-visible transition-all duration-300 ${
            isActive || isCurrent
              ? "bg-foreground/15 border border-foreground/25"
              : isHovered 
                ? "bg-foreground/10 border border-foreground/15" 
                : "bg-secondary border border-border"
          }`}
        >
          {IconComponent ? (
            <motion.div
              initial="initial"
              animate={isHovered ? "hover" : "initial"}
              whileTap="tap"
              variants={iconAnimations}
              transition={{ duration: 0.5 }}
            >
              <IconComponent className="w-6 h-6 md:w-7 md:h-7 text-foreground" strokeWidth={1.5} />
            </motion.div>
          ) : step.video ? (
            <LazyVideo src={step.video} fallbackIndex={index + 1} />
          ) : null}
          
          <AnimatePresence>
            {(isActive || isCurrent || isHovered) && (
              <motion.div
                className="absolute inset-0 rounded-full border border-foreground/20"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </AnimatePresence>
        </div>
      
        <span className={`text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
          isActive || isCurrent ? "text-foreground/70" : "text-muted-foreground"
        }`}>
          Steg {index + 1}
        </span>
        
        <h3 className={`text-lg md:text-xl font-semibold mt-2 mb-3 transition-colors duration-300 ${
          isActive || isCurrent ? "text-foreground" : "text-foreground/80"
        }`}>
          {step.title}
        </h3>
        
        <p className={`text-sm leading-relaxed mb-2 transition-colors duration-300 ${
          isActive || isCurrent ? "text-muted-foreground" : "text-muted-foreground/80"
        }`}>
          {step.description}
        </p>

        {step.bullets && step.bullets.length > 0 && (
          <ul className="space-y-2 mb-3">
            {step.bullets.map((bullet, i) => (
              <li key={i} className={`flex items-center gap-2.5 text-sm transition-colors duration-300 ${
                isActive || isCurrent ? "text-muted-foreground" : "text-muted-foreground/80"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  isActive || isCurrent ? "bg-foreground/40" : "bg-foreground/20"
                }`} />
                <span className="tracking-tight">{bullet}</span>
              </li>
            ))}
          </ul>
        )}

        {step.descriptionAfter && (
          <p className={`text-sm leading-relaxed mb-4 transition-colors duration-300 ${
            isActive || isCurrent ? "text-muted-foreground" : "text-muted-foreground/80"
          }`}>
            {step.descriptionAfter}
          </p>
        )}

        {!step.bullets && (
          <div className="mb-4" />
        )}
      </motion.div>
    </div>
  );
};

export default HowItWorks;
