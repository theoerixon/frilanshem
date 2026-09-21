import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import TypewriterText from "./TypewriterText";
import step1Webm from "@/assets/step1-icon.webm";
import step2Webm from "@/assets/step2-icon.webm";
import step3Webm from "@/assets/step3-icon.webm";
import step4Webm from "@/assets/step4-icon.webm";
import step1Mp4 from "@/assets/step1-icon.mp4";
import step2Mov from "@/assets/step2-icon.mov";
import step3Mov from "@/assets/step3-icon.mov";
import step4Mov from "@/assets/step4-icon.mov";

const steps = [
  {
    videoWebm: step1Webm,
    videoFallback: step1Mp4,
    fallbackType: "video/mp4" as const,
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
    videoWebm: step2Webm,
    videoFallback: step2Mov,
    fallbackType: "video/quicktime" as const,
    title: "Matchning",
    description: "Efter frilansarens acceptans möjliggörs professionell dialog via chatt eller telefon. Ni godkänner eller avböjer – vid ömsesidig bekräftelse etableras ett bindande uppdragsavtal med omedelbar verkan.",
  },
  {
    videoWebm: step3Webm,
    videoFallback: step3Mov,
    fallbackType: "video/quicktime" as const,
    title: "Utförande",
    description: "Samarbeta sömlöst via chatt, video- eller telefonmöten – alltid med er i centrum. Full kontroll över uppdragets alla faser ligger i era händer. Vid minsta behov av stöd når ni Frilanshems prioriterade support inom kortast möjliga tid – vi finns där för att ni ska kunna fokusera på resultatet.",
  },
  {
    videoWebm: step4Webm,
    videoFallback: step4Mov,
    fallbackType: "video/quicktime" as const,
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
    <section id="hur-det-fungerar" ref={sectionRef} className="relative section-padding bg-background">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="heading-lg text-foreground whitespace-nowrap">
            <TypewriterText 
              text="Från ansökan till leverans" 
              delay={0.3}
              characterDelay={0.04}
            />
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed font-medium tracking-tight">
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

// Mobile WebKit keeps stale composited snapshots of transformed/infinitely
// animated elements while scrolling, which shows up as cards appearing twice.
// On touch/small screens we therefore avoid transforms and looping animations
// entirely and reveal cards with a plain opacity transition instead.
const isMobileViewport = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(max-width: 1023px)").matches ||
    window.matchMedia("(pointer: coarse)").matches);

const StepCard = ({ step, index, isActive, isCurrent, isHovered, onHoverStart, onHoverEnd }: StepCardProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const mobile = useRef(isMobileViewport()).current;
  const [revealed, setRevealed] = useState(!mobile);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Safari requires muted to be set programmatically for autoplay
    video.muted = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.load();
    const tryPlay = () => {
      if (video.paused) {
        video.play().catch(() => {});
      }
    };
    tryPlay();
    // Fallback: retry on user interaction (iOS Safari)
    document.addEventListener("touchstart", tryPlay, { once: true });
    // Play when visible, pause when scrolled away (keeps mobile compositing calm)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) tryPlay();
        else if (mobile && !video.paused) video.pause();
      },
      { threshold: 0.1 }
    );
    observer.observe(video);
    return () => {
      document.removeEventListener("touchstart", tryPlay);
      observer.disconnect();
    };
  }, [mobile]);

  // Mobile: simple one-time opacity reveal, no transforms.
  useEffect(() => {
    if (!mobile) return;
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mobile]);

  const highlighted = isActive || isCurrent;

  const cardClassName = `relative bg-card/80 rounded-2xl p-6 md:p-8 border cursor-pointer transition-[border-color,box-shadow,opacity] duration-500 ${
    highlighted
      ? "border-border shadow-[0_0_40px_rgba(255,255,255,0.04)]"
      : isHovered
        ? "border-border/80"
        : "border-border/50"
  }`;

  const cardContent = (
    <>
        <div 
          className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mb-4 md:mb-6 relative overflow-hidden transition-[background-color,box-shadow] duration-500 ring-1 ${
            highlighted
              ? "bg-foreground/10 ring-foreground/20 shadow-[0_0_20px_rgba(255,255,255,0.06)]"
              : isHovered 
                ? "bg-foreground/8 ring-foreground/15" 
                : "bg-secondary/80 ring-border/60"
          }`}
        >
          {/* Sized instead of transform-scaled to avoid an extra compositing layer */}
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            // @ts-ignore webkit-playsinline for iOS Safari
            webkit-playsinline=""
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover object-center"
          >
            <source src={step.videoWebm} type="video/webm" />
            <source src={step.videoFallback} type={step.fallbackType} />
          </video>
          
          {!mobile && (
            <AnimatePresence>
              {(highlighted || isHovered) && (
                <motion.div
                  className="absolute inset-0 rounded-full border border-foreground/20"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </AnimatePresence>
          )}
        </div>
      
        <span className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300 ${
          isActive || isCurrent ? "text-foreground/70" : "text-muted-foreground"
        }`}>
          Steg {index + 1}
        </span>
        
        <h3 className={`text-lg md:text-xl font-bold mt-2 mb-3 transition-colors duration-300 ${
          isActive || isCurrent ? "text-foreground" : "text-foreground/80"
        }`}>
          {step.title}
        </h3>
        
        <p className={`text-sm leading-relaxed mb-2 font-medium transition-colors duration-300 ${
          isActive || isCurrent ? "text-muted-foreground" : "text-muted-foreground/80"
        }`}>
          {step.description}
        </p>

        {step.bullets && step.bullets.length > 0 && (
          <ul className="space-y-2 mb-3">
            {step.bullets.map((bullet, i) => (
              <li key={i} className={`flex items-center gap-2.5 text-sm font-medium transition-colors duration-300 ${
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
          <p className={`text-sm leading-relaxed mb-4 font-medium transition-colors duration-300 ${
            isActive || isCurrent ? "text-muted-foreground" : "text-muted-foreground/80"
          }`}>
            {step.descriptionAfter}
          </p>
        )}

        {!step.bullets && (
          <div className="mb-4" />
        )}
    </>
  );

  if (mobile) {
    return (
      <div className="relative group">
        <div
          ref={cardRef}
          className={cardClassName}
          style={{ opacity: revealed ? 1 : 0, transitionDuration: "700ms" }}
        >
          {cardContent}
        </div>
      </div>
    );
  }

  return (
    <div className="relative group">
      <motion.div 
        className={cardClassName}
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1, duration: 0.5 }}
      >
        {cardContent}
      </motion.div>
    </div>
  );
};

export default HowItWorks;