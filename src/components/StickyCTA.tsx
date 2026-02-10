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
          className="fixed bottom-6 left-1/2 z-50"
          initial={{ opacity: 0, y: 20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 20, x: "-50%" }}
          transition={{ duration: 0.3 }}
        >
          <motion.button
            onClick={onRequestFreelancer}
            className="group relative overflow-hidden inline-flex items-center gap-2 h-12 px-6 text-sm font-medium bg-white text-black rounded-full shadow-[0_8px_30px_rgba(255,255,255,0.15)] border border-white/20"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <span className="relative z-10 font-semibold tracking-tight">Ansök gratis</span>
            <ArrowRight className="relative z-10 w-4 h-4" />
            <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-black/10 to-transparent" />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickyCTA;
