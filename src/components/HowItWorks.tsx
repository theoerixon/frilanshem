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
    title: "Beskriv ditt uppdrag",
    description: "Fyll i vad du behöver hjälp med, tidsplan och budget. Det tar under en minut och är helt gratis.",
    bullets: [] as string[],
    descriptionAfter: "",
  },
  {
    videoWebm: step2Webm,
    videoFallback: step2Mov,
    fallbackType: "video/quicktime" as const,
    title: "En frilansare accepterar",
    description: "En matchande frilansare tackar ja till ditt uppdrag. Ni får direktkontakt, stämmer av detaljerna och bekräftar samarbetet.",
  },
  {
    videoWebm: step3Webm,
    videoFallback: step3Mov,
    fallbackType: "video/quicktime" as const,
    title: "Uppdraget utförs",
    description: "Frilansaren sätter igång. Ni samarbetar smidigt och du har full insyn under hela arbetets gång.",
  },
  {
    videoWebm: step4Webm,
    videoFallback: step4Mov,
    fallbackType: "video/quicktime" as const,
    title: "Godkänn och betala",
    description: "När arbetet är klart granskar du resultatet. Ingen förskottsbetalning – du betalar först när du är nöjd.",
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
              text="Från förfrågan till leverans" 
              delay={0.3}
              characterDelay={0.04}
            />
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed font-medium tracking-tight">
            Enkel matchning och full trygghet i fyra steg. Ni har direktkontakt och du godkänner alltid innan betalning.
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
    video.defaultMuted = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    let visible = true;
    let retryTimer: number | undefined;

    // Mobile browsers (iOS Safari, Instagram/LinkedIn in-app) silently reject
    // or suspend play() during momentum scrolling. Keep retrying while the
    // video is on screen instead of giving up after the first failed attempt.
    const tryPlay = (attempt = 0) => {
      window.clearTimeout(retryTimer);
      if (!visible || !video.paused) return;
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (attempt < 8) {
            retryTimer = window.setTimeout(() => tryPlay(attempt + 1), 250 + attempt * 150);
          }
        });
      }
    };
    const resume = () => tryPlay();

    // If the browser pauses the clip on its own while it is visible, resume it.
    const onPause = () => {
      if (visible) retryTimer = window.setTimeout(resume, 150);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") resume();
    };

    video.addEventListener("pause", onPause);
    video.addEventListener("stalled", resume);
    video.addEventListener("suspend", resume);
    video.addEventListener("canplay", resume);
    document.addEventListener("visibilitychange", onVisibility);
    // Retry after every touch/scroll gesture ends (iOS unblocks play then)
    window.addEventListener("touchend", resume, { passive: true });
    window.addEventListener("scrollend", resume, { passive: true });
    window.addEventListener("pageshow", resume);

    tryPlay();

    // Play when visible, pause when scrolled far away (keeps mobile compositing calm)
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          tryPlay();
        } else if (mobile && !video.paused) {
          video.pause();
        }
      },
      { threshold: 0, rootMargin: "200px 0px" }
    );
    observer.observe(video);
    return () => {
      window.clearTimeout(retryTimer);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("stalled", resume);
      video.removeEventListener("suspend", resume);
      video.removeEventListener("canplay", resume);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("touchend", resume);
      window.removeEventListener("scrollend", resume);
      window.removeEventListener("pageshow", resume);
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
      
        <span className={`absolute top-6 right-6 md:top-8 md:right-8 h-14 md:h-16 flex items-center text-base md:text-lg font-extrabold uppercase tracking-[0.14em] transition-colors duration-300 ${
          isActive || isCurrent ? "text-foreground" : "text-foreground/60"
        }`}>
          Steg {index + 1}
        </span>
        
        <h3 className={`text-xl md:text-2xl font-bold tracking-tight mb-3 transition-colors duration-300 ${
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