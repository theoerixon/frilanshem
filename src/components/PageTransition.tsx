import { motion } from "framer-motion";
import { ReactNode, useRef } from "react";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

const pageVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
  },
  exit: {
    opacity: 0,
    y: -4,
  },
};

const pageTransition = {
  type: "tween" as const,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  duration: 0.65,
};

export default function PageTransition({ children, className = "" }: PageTransitionProps) {
  const ref = useRef<HTMLDivElement>(null);

  // On mobile Safari/Chrome the composited layer created by the enter
  // animation (transform + opacity) survives after the animation finishes and
  // causes ghosted/duplicated sections while scrolling. Once the page has
  // animated in we strip every compositing hint so the element goes back to
  // being painted normally in the document flow.
  const settle = (definition: string) => {
    if (definition !== "animate") return;
    const el = ref.current;
    if (!el) return;
    el.style.transform = "none";
    el.style.opacity = "";
    el.style.willChange = "auto";
    el.style.backfaceVisibility = "";
    el.style.perspective = "";
  };

  return (
    <motion.div
      ref={ref}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      transition={pageTransition}
      onAnimationComplete={settle}
      style={{ willChange: "opacity, transform" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
