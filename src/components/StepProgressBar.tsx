import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef } from "react";

interface StepProgressBarProps {
  totalSteps: number;
  containerRef: React.RefObject<HTMLElement>;
}

const StepProgressBar = ({ totalSteps, containerRef }: StepProgressBarProps) => {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.8", "end 0.5"],
  });

  // Smooth spring animation for premium feel
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Transform progress to percentage
  const progressWidth = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  // Calculate which steps are active
  const stepProgress = useTransform(smoothProgress, (value) => {
    return Math.floor(value * totalSteps) + 1;
  });

  return (
    <div className="hidden lg:block absolute top-[52px] left-0 right-0 z-0 px-8">
      {/* Background track */}
      <div className="relative w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
        {/* Animated progress fill */}
        <motion.div
          className="absolute top-0 left-0 h-full rounded-full"
          style={{
            width: progressWidth,
            background: "linear-gradient(90deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,1) 100%)",
            boxShadow: "0 0 20px rgba(255,255,255,0.5), 0 0 40px rgba(255,255,255,0.3)",
          }}
        />
        
        {/* Glow effect at the end of progress */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full"
          style={{
            left: progressWidth,
            marginLeft: "-8px",
            background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 70%)",
            opacity: useTransform(smoothProgress, [0, 0.05, 0.95, 1], [0, 1, 1, 0]),
          }}
        />
      </div>

      {/* Step indicators */}
      <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-[calc(12.5%-16px)]">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const stepThreshold = index / totalSteps;
          
          return (
            <motion.div
              key={index}
              className="relative"
              style={{
                opacity: useTransform(
                  smoothProgress,
                  [stepThreshold - 0.05, stepThreshold + 0.05],
                  [0.3, 1]
                ),
              }}
            >
              {/* Outer glow ring */}
              <motion.div
                className="absolute -inset-2 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)",
                  scale: useTransform(
                    smoothProgress,
                    [stepThreshold - 0.1, stepThreshold, stepThreshold + 0.1],
                    [0.5, 1.5, 1]
                  ),
                  opacity: useTransform(
                    smoothProgress,
                    [stepThreshold - 0.1, stepThreshold, stepThreshold + 0.2],
                    [0, 0.8, 0.3]
                  ),
                }}
              />
              
              {/* Step dot */}
              <motion.div
                className="w-3 h-3 rounded-full border-2 border-white/40 bg-background relative z-10"
                style={{
                  backgroundColor: useTransform(
                    smoothProgress,
                    [stepThreshold - 0.05, stepThreshold + 0.05],
                    ["hsl(var(--background))", "hsl(0 0% 100%)"]
                  ),
                  borderColor: useTransform(
                    smoothProgress,
                    [stepThreshold - 0.05, stepThreshold + 0.05],
                    ["rgba(255,255,255,0.4)", "rgba(255,255,255,1)"]
                  ),
                  boxShadow: useTransform(
                    smoothProgress,
                    [stepThreshold - 0.05, stepThreshold + 0.05],
                    ["0 0 0 rgba(255,255,255,0)", "0 0 15px rgba(255,255,255,0.6)"]
                  ),
                }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default StepProgressBar;
