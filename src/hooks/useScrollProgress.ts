import { useScroll, useTransform, MotionValue } from "framer-motion";
import { RefObject, useMemo } from "react";

interface ScrollProgressResult {
  progress: MotionValue<number>;
  activeStepProgress: MotionValue<number>;
}

export const useScrollProgress = (
  containerRef: RefObject<HTMLElement>,
  totalSteps: number = 4
): ScrollProgressResult => {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Transform scroll progress to a 0-1 range within the visible section
  const progress = useTransform(scrollYProgress, [0.1, 0.9], [0, 1]);
  
  // Calculate which step is currently active (0 to totalSteps)
  const activeStepProgress = useTransform(
    scrollYProgress,
    [0.15, 0.85],
    [0, totalSteps]
  );

  return useMemo(
    () => ({
      progress,
      activeStepProgress,
    }),
    [progress, activeStepProgress]
  );
};

export default useScrollProgress;
