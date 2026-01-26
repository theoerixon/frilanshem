import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface StickyCTAProps {
  onRequestFreelancer: () => void;
}

const StickyCTA = ({ onRequestFreelancer }: StickyCTAProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show after scrolling past hero (approximately 600px)
      const heroHeight = 600;
      const footerOffset = document.body.scrollHeight - window.innerHeight - 300;
      const scrollY = window.scrollY;
      
      // Hide when near footer
      const nearFooter = scrollY > footerOffset;
      
      setIsVisible(scrollY > heroHeight && !nearFooter);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
            className="relative inline-flex items-center gap-2 h-12 px-6 text-sm font-medium bg-white text-black rounded-full shadow-[0_8px_30px_rgba(255,255,255,0.15)] overflow-hidden border border-white/20"
            whileHover={{ scale: 1.05, boxShadow: "0 12px 40px rgba(255,255,255,0.25)" }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            {/* Subtle pulse ring animation */}
            <motion.span
              className="absolute inset-0 rounded-full border border-white/30"
              animate={{
                scale: [1, 1.3, 1.3],
                opacity: [0.5, 0, 0],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
            
            {/* Premium shimmer effect */}
            <motion.span
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
              animate={{
                x: ["-200%", "200%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
                repeatDelay: 2,
              }}
            />
            
            <span className="relative z-10 font-semibold tracking-tight">Ansök om frilansare</span>
            <motion.span
              className="relative z-10"
              animate={{ x: [0, 4, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <ArrowRight className="w-4 h-4" />
            </motion.span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickyCTA;
