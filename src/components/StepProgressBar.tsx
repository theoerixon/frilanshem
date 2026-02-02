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

  // Smooth spring animation for premium feel
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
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

  return (
    <div className="hidden lg:block absolute top-[88px] left-[calc(12.5%+32px)] right-[calc(12.5%+32px)] z-10">
      {/* Main container with line */}
      <div className="relative w-full h-5 flex items-center">
        {/* Background track - subtle line */}
        <div className="absolute left-0 right-0 h-[2px] bg-white/10 rounded-full" />
        
        {/* Animated progress fill with premium gradient */}
        <motion.div
          className="absolute left-0 h-[2px] rounded-full"
          style={{
            width: progressWidth,
            background: "linear-gradient(90deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,1) 100%)",
            boxShadow: "0 0 15px rgba(255,255,255,0.5), 0 0 30px rgba(255,255,255,0.25), 0 0 45px rgba(255,255,255,0.1)",
          }}
        />
        
        {/* Glow orb at the leading edge */}
        <motion.div
          className="absolute w-8 h-8 rounded-full pointer-events-none -translate-y-1/2 top-1/2"
          style={{
            left: progressWidth,
            marginLeft: "-16px",
            background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.4) 25%, transparent 60%)",
            boxShadow: "0 0 30px rgba(255,255,255,0.7), 0 0 60px rgba(255,255,255,0.35)",
            opacity: useTransform(smoothProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]),
          }}
        />
      </div>
    </div>
  );
};

const MobileProgressBar = ({ smoothProgress }: ProgressBarInnerProps) => {
  const progressHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="lg:hidden absolute left-4 top-0 bottom-0 z-10">
      {/* Main container with line */}
      <div className="relative h-full w-5 flex justify-center">
        {/* Background track - vertical line */}
        <div className="absolute top-0 bottom-0 w-[2px] bg-white/10 rounded-full" />
        
        {/* Animated progress fill */}
        <motion.div
          className="absolute top-0 w-[2px] rounded-full"
          style={{
            height: progressHeight,
            background: "linear-gradient(180deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,1) 100%)",
            boxShadow: "0 0 12px rgba(255,255,255,0.5), 0 0 24px rgba(255,255,255,0.25)",
          }}
        />
        
        {/* Glow orb at the leading edge */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 w-6 h-6 rounded-full pointer-events-none"
          style={{
            top: progressHeight,
            marginTop: "-12px",
            background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.4) 30%, transparent 60%)",
            boxShadow: "0 0 25px rgba(255,255,255,0.6), 0 0 50px rgba(255,255,255,0.3)",
            opacity: useTransform(smoothProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]),
          }}
        />
      </div>
    </div>
  );
};

export default StepProgressBar;
