import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface StickyCTAProps {
  onRequestFreelancer: () => void;
}

const StickyCTA = ({ onRequestFreelancer }: StickyCTAProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const rafId = useRef(0);
  const lastVisible = useRef(false);

  const checkVisibility = useCallback(() => {
    const heroHeight = 600;
    const footerOffset = document.body.scrollHeight - window.innerHeight - 300;
    const scrollY = window.scrollY;
    const visible = scrollY > heroHeight && scrollY <= footerOffset;

    if (visible !== lastVisible.current) {
      lastVisible.current = visible;
      setIsVisible(visible);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(checkVisibility);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    checkVisibility();
    return () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener("scroll", onScroll);
    };
  }, [checkVisibility]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed bottom-6 left-1/2 z-50 cta-beam-glow"
          initial={{ opacity: 0, y: 20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 20, x: "-50%" }}
          transition={{ duration: 0.3 }}
        >
          <motion.button
            onClick={onRequestFreelancer}
            className="relative inline-flex items-center gap-2 h-12 px-6 text-sm font-bold bg-foreground text-background rounded-full border border-foreground/20 shadow-[0_8px_30px_rgba(0,0,0,0.3)] cta-border-beam"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <span className="font-bold tracking-tight">Ansök gratis</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickyCTA;
