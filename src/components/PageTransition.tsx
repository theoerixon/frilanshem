import { motion } from "framer-motion";
import { ReactNode, useRef } from "react";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

// Mobile browsers (iOS Safari / Chrome) keep the composited layer created by a
// transform-based page transition alive after the animation ends, which shows
// up as ghosted/duplicated sections while scrolling. On touch/small screens we
// therefore animate opacity only — no transform, no new stacking layer.
const isMobileViewport = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(max-width: 768px)").matches ||
    window.matchMedia("(pointer: coarse)").matches);

const desktopVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
};

const mobileVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const pageTransition = {
  type: "tween" as const,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  duration: 0.45,
};

export default function PageTransition({ children, className = "" }: PageTransitionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mobile = useRef(isMobileViewport()).current;

  // Mobile WebKit can keep a snapshot of an animated route wrapper in the
  // scrolling compositor after client-side navigation. Rendering a normal
  // div on touch/small screens avoids creating that layer in the first place
  // and prevents sections from appearing twice while scrolling.
  if (mobile) {
    return <div className={className}>{children}</div>;
  }

  // Once the page has animated in, strip every compositing hint and force a
  // repaint so the browser drops the temporary layer entirely.
  const settle = (definition: string) => {
    if (definition !== "animate") return;
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.opacity = "";
    el.style.willChange = "auto";
    el.style.backfaceVisibility = "";
    el.style.perspective = "";
    el.style.isolation = "";
    // Force a synchronous repaint to flush the stale composited layer.
    requestAnimationFrame(() => {
      el.style.display = "flow-root";
      void el.offsetHeight;
      el.style.display = "";
      el.style.willChange = "auto";
    });
  };

  return (
    <motion.div
      ref={ref}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={desktopVariants}
      transition={pageTransition}
      onAnimationComplete={settle}
      className={className}

    >
      {children}
    </motion.div>
  );
}
