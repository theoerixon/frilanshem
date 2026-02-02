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
    return <MobileProgressBar smoothProgress={smoothProgress} totalSteps={totalSteps} activeStep={activeStep} />;
  }

  return <DesktopProgressBar smoothProgress={smoothProgress} totalSteps={totalSteps} activeStep={activeStep} />;
};

interface ProgressBarInnerProps {
  smoothProgress: MotionValue<number>;
  totalSteps: number;
  activeStep: number;
}

const DesktopProgressBar = ({ smoothProgress, totalSteps, activeStep }: ProgressBarInnerProps) => {
  const progressWidth = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="hidden lg:block absolute top-[88px] left-[calc(12.5%+32px)] right-[calc(12.5%+32px)] z-10">
      {/* Main container with line and dots */}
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
            background: "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.3) 30%, transparent 70%)",
            boxShadow: "0 0 25px rgba(255,255,255,0.6), 0 0 50px rgba(255,255,255,0.3)",
            opacity: useTransform(smoothProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]),
          }}
        />

        {/* Step node indicators - positioned ON the line */}
        {Array.from({ length: totalSteps }).map((_, index) => {
          const position = (index / (totalSteps - 1)) * 100;
          const isActive = index < activeStep;
          const isCurrent = index === activeStep - 1;
          
          return (
            <motion.div
              key={index}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
              style={{ left: `${position}%` }}
              initial={{ scale: 0.8 }}
              animate={{ 
                scale: isActive || isCurrent ? 1 : 0.9,
              }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {/* Outer glow ring for active/current */}
              {(isActive || isCurrent) && (
                <motion.div
                  className="absolute inset-0 w-10 h-10 -ml-[13px] -mt-[13px] rounded-full"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                  style={{
                    background: "radial-gradient(circle, rgba(255,255,255,0.5) 0%, transparent 70%)",
                  }}
                />
              )}
              
              {/* Inner glow for active */}
              {(isActive || isCurrent) && (
                <motion.div
                  className="absolute inset-0 w-6 h-6 -ml-[6px] -mt-[6px] rounded-full"
                  style={{
                    background: "radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)",
                    filter: "blur(2px)",
                  }}
                />
              )}
              
              {/* Step dot */}
              <motion.div
                className={`relative w-3.5 h-3.5 rounded-full transition-all duration-500 ${
                  isActive || isCurrent
                    ? "bg-white shadow-[0_0_12px_rgba(255,255,255,0.8),0_0_24px_rgba(255,255,255,0.4)]"
                    : "bg-white/20 border border-white/30"
                }`}
                animate={{
                  boxShadow: isActive || isCurrent 
                    ? "0 0 12px rgba(255,255,255,0.8), 0 0 24px rgba(255,255,255,0.4)" 
                    : "none"
                }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

const MobileProgressBar = ({ smoothProgress, totalSteps, activeStep }: ProgressBarInnerProps) => {
  const progressHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="lg:hidden absolute left-4 top-0 bottom-0 z-10">
      {/* Main container with line and dots */}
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
            background: "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.3) 40%, transparent 70%)",
            boxShadow: "0 0 20px rgba(255,255,255,0.6)",
            opacity: useTransform(smoothProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]),
          }}
        />

        {/* Step node indicators - positioned ON the line */}
        {Array.from({ length: totalSteps }).map((_, index) => {
          const position = (index / (totalSteps - 1)) * 100;
          const isActive = index < activeStep;
          const isCurrent = index === activeStep - 1;
          
          return (
            <motion.div
              key={index}
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ top: `${position}%` }}
              initial={{ scale: 0.8 }}
              animate={{ 
                scale: isActive || isCurrent ? 1 : 0.9,
              }}
              transition={{ duration: 0.4 }}
            >
              {/* Pulse ring for active */}
              {(isActive || isCurrent) && (
                <motion.div
                  className="absolute inset-0 w-8 h-8 -ml-[10px] -mt-[10px] rounded-full"
                  initial={{ scale: 0.5, opacity: 0.5 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{
                    background: "radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)",
                  }}
                />
              )}
              
              {/* Step dot */}
              <motion.div
                className={`relative w-3 h-3 rounded-full transition-all duration-500 ${
                  isActive || isCurrent
                    ? "bg-white shadow-[0_0_10px_rgba(255,255,255,0.8),0_0_20px_rgba(255,255,255,0.4)]"
                    : "bg-white/20 border border-white/30"
                }`}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default StepProgressBar;
