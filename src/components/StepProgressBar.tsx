import { motion, useTransform, useSpring, MotionValue } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import { useScroll } from "framer-motion";

interface StepProgressBarProps {
  totalSteps: number;
  containerRef: React.RefObject<HTMLElement>;
  activeStep: number;
}

const StepProgressBar = ({ totalSteps, containerRef, activeStep }: StepProgressBarProps) => {
  const isMobile = useIsMobile();
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.6", "end 0.4"],
  });

  // Optimized spring with GPU-friendly settings
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  if (isMobile) {
    return <MobileProgressBar smoothProgress={smoothProgress} />;
  }

  return <DesktopProgressBar smoothProgress={smoothProgress} />;
};

interface ProgressBarInnerProps {
  smoothProgress: MotionValue<number>;
}

const DesktopProgressBar = ({ smoothProgress }: ProgressBarInnerProps) => {
  const progressWidth = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);
  const glowOpacity = useTransform(smoothProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);

  return (
    <div className="hidden lg:block absolute top-[88px] left-[calc(12.5%+32px)] right-[calc(12.5%+32px)] z-10 will-change-transform">
      {/* Main container */}
      <div className="relative w-full h-5 flex items-center">
        {/* Background track */}
        <div className="absolute left-0 right-0 h-[2px] bg-white/10 rounded-full" />
        
        {/* Animated progress fill - GPU accelerated */}
        <motion.div
          className="absolute left-0 h-[2px] rounded-full origin-left will-change-transform"
          style={{
            width: progressWidth,
            background: "linear-gradient(90deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.6) 40%, rgba(255,255,255,0.85) 70%, rgba(255,255,255,1) 100%)",
            boxShadow: "0 0 12px rgba(255,255,255,0.4), 0 0 24px rgba(255,255,255,0.2)",
          }}
        />
        
        {/* Glow orb - GPU accelerated */}
        <motion.div
          className="absolute w-6 h-6 rounded-full pointer-events-none -translate-y-1/2 top-1/2 will-change-transform"
          style={{
            left: progressWidth,
            marginLeft: "-12px",
            background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.4) 30%, transparent 65%)",
            boxShadow: "0 0 20px rgba(255,255,255,0.6), 0 0 40px rgba(255,255,255,0.3)",
            opacity: glowOpacity,
          }}
        />
      </div>
    </div>
  );
};

const MobileProgressBar = ({ smoothProgress }: ProgressBarInnerProps) => {
  const progressHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);
  const glowOpacity = useTransform(smoothProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);

  return (
    <div className="lg:hidden absolute left-4 top-0 bottom-0 z-10 will-change-transform">
      {/* Main container */}
      <div className="relative h-full w-5 flex justify-center">
        {/* Background track */}
        <div className="absolute top-0 bottom-0 w-[2px] bg-white/10 rounded-full" />
        
        {/* Animated progress fill - GPU accelerated */}
        <motion.div
          className="absolute top-0 w-[2px] rounded-full origin-top will-change-transform"
          style={{
            height: progressHeight,
            background: "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.6) 40%, rgba(255,255,255,0.85) 70%, rgba(255,255,255,1) 100%)",
            boxShadow: "0 0 10px rgba(255,255,255,0.4), 0 0 20px rgba(255,255,255,0.2)",
          }}
        />
        
        {/* Glow orb - GPU accelerated */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full pointer-events-none will-change-transform"
          style={{
            top: progressHeight,
            marginTop: "-10px",
            background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.4) 35%, transparent 65%)",
            boxShadow: "0 0 16px rgba(255,255,255,0.5), 0 0 32px rgba(255,255,255,0.25)",
            opacity: glowOpacity,
          }}
        />
      </div>
    </div>
  );
};

export default StepProgressBar;
