import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface GoogleReviewButtonProps {
  googleBusinessUrl: string;
}

const GoogleReviewButton = ({ googleBusinessUrl }: GoogleReviewButtonProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isMobile = useIsMobile();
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

  const handleClick = () => {
    window.open(googleBusinessUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed bottom-6 right-6 z-40"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          <motion.button
            onClick={handleClick}
            onMouseEnter={() => !isMobile && setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="inline-flex items-center gap-2 h-12 bg-white/10 backdrop-blur-md border border-white/20 text-foreground rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.25)] overflow-hidden cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={{
              paddingLeft: isHovered ? 20 : 14,
              paddingRight: isHovered ? 20 : 14,
            }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            aria-label="Lämna en recension på Google"
          >
            <Star className="w-5 h-5 fill-current shrink-0" />
            <AnimatePresence>
              {isHovered && (
                <motion.span
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="whitespace-nowrap text-sm font-medium overflow-hidden"
                >
                  Lämna en recension
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GoogleReviewButton;
