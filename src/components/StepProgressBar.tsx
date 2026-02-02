import { motion, useScroll, useTransform, useSpring, MotionValue } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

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
      {/* Background track - subtle line */}
      <div className="relative w-full h-[3px] bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
        {/* Animated progress fill with premium gradient */}
        <motion.div
          className="absolute top-0 left-0 h-full rounded-full"
          style={{
            width: progressWidth,
            background: "linear-gradient(90deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.6) 40%, rgba(255,255,255,0.9) 70%, rgba(255,255,255,1) 100%)",
            boxShadow: "0 0 20px rgba(255,255,255,0.4), 0 0 40px rgba(255,255,255,0.2), 0 0 60px rgba(255,255,255,0.1)",
          }}
        />
        
        {/* Glow orb at the leading edge */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full pointer-events-none"
          style={{
            left: progressWidth,
            marginLeft: "-12px",
            background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.5) 40%, transparent 70%)",
            boxShadow: "0 0 30px rgba(255,255,255,0.8), 0 0 60px rgba(255,255,255,0.4)",
            opacity: useTransform(smoothProgress, [0, 0.03, 0.97, 1], [0, 1, 1, 0]),
          }}
        />
      </div>

      {/* Step node indicators */}
      <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isActive = index < activeStep;
          const isCurrent = index === activeStep - 1;
          
          return (
            <motion.div
              key={index}
              className="relative flex items-center justify-center"
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ 
                scale: isActive || isCurrent ? 1 : 0.85, 
                opacity: isActive || isCurrent ? 1 : 0.4 
              }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              {/* Outer glow ring for active/current */}
              {(isActive || isCurrent) && (
                <motion.div
                  className="absolute w-10 h-10 rounded-full"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                  style={{
                    background: "radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)",
                  }}
                />
              )}
              
              {/* Step number circle */}
              <motion.div
                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300 text-xs font-bold ${
                  isActive || isCurrent
                    ? "bg-white border-white text-background shadow-[0_0_20px_rgba(255,255,255,0.6)]"
                    : "bg-background border-white/30 text-white/50"
                }`}
              >
                {index + 1}
              </motion.div>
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
    <div className="lg:hidden absolute left-6 top-0 bottom-0 z-10 flex flex-col items-center">
      {/* Background track - vertical line */}
      <div className="relative w-[3px] h-full bg-white/10 rounded-full overflow-hidden">
        {/* Animated progress fill */}
        <motion.div
          className="absolute top-0 left-0 w-full rounded-full"
          style={{
            height: progressHeight,
            background: "linear-gradient(180deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,1) 100%)",
            boxShadow: "0 0 15px rgba(255,255,255,0.5), 0 0 30px rgba(255,255,255,0.25)",
          }}
        />
        
        {/* Glow orb at the leading edge */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full pointer-events-none"
          style={{
            top: progressHeight,
            marginTop: "-10px",
            background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.4) 50%, transparent 70%)",
            boxShadow: "0 0 20px rgba(255,255,255,0.7)",
            opacity: useTransform(smoothProgress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]),
          }}
        />
      </div>

      {/* Step node indicators - positioned absolutely along the line */}
      {Array.from({ length: totalSteps }).map((_, index) => {
        const stepPosition = (index / (totalSteps - 1)) * 100;
        const isActive = index < activeStep;
        const isCurrent = index === activeStep - 1;
        
        return (
          <motion.div
            key={index}
            className="absolute left-1/2 -translate-x-1/2"
            style={{ top: `${stepPosition}%` }}
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{ 
              scale: isActive || isCurrent ? 1 : 0.85, 
              opacity: isActive || isCurrent ? 1 : 0.4 
            }}
            transition={{ duration: 0.4 }}
          >
            {/* Pulse ring for active */}
            {(isActive || isCurrent) && (
              <motion.div
                className="absolute inset-0 w-8 h-8 -ml-[12px] -mt-[12px] rounded-full"
                initial={{ scale: 0.5, opacity: 0.5 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{
                  background: "radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)",
                }}
              />
            )}
            
            {/* Step number circle */}
            <motion.div
              className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all duration-300 text-xs font-bold ${
                isActive || isCurrent
                  ? "bg-white border-white text-background shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                  : "bg-background border-white/30 text-white/50"
              }`}
            >
              {index + 1}
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default StepProgressBar;
