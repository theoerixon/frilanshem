import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

const CookieBanner = () => {
  const [isVisible, setIsVisible] = useState(false);
  const isDashboard = useLocation().pathname.startsWith("/dashboard");

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem("cookie-consent", "all");
    setIsVisible(false);
  };

  const acceptNecessary = () => {
    localStorage.setItem("cookie-consent", "necessary");
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 60, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 60, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", damping: 26, stiffness: 300, delay: 0.1 }}
          className={`fixed left-4 right-4 md:left-auto md:right-8 md:bottom-8 z-50 md:max-w-[420px] ${
            // Lift above the dashboard's mobile bottom nav so it never covers it
            isDashboard ? "bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))]" : "bottom-4"
          }`}
        >
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card/95 backdrop-blur-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.5)]">
            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />

            <button
              onClick={acceptNecessary}
              className="absolute top-4 right-4 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200 z-10"
              aria-label="Stäng"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <div className="relative p-6 md:p-7">
              {/* Icon + Title row */}
              <div className="flex items-center gap-3 mb-3.5">
                <div className="h-10 w-10 rounded-2xl bg-secondary border border-border flex items-center justify-center">
                  <span className="text-lg leading-none">🍪</span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-foreground tracking-tight leading-none">
                    Cookies & integritet
                  </h3>
                </div>
              </div>

              {/* Description */}
              <p className="text-[13px] leading-[1.6] text-muted-foreground mb-5 pr-6">
                Vi använder cookies för att ge dig bästa möjliga upplevelse och anpassa innehåll.{" "}
                <Link
                  to="/cookiepolicy"
                  className="text-foreground/70 hover:text-foreground underline underline-offset-[3px] decoration-foreground/15 hover:decoration-foreground/40 transition-colors duration-200"
                >
                  Läs vår cookiepolicy
                </Link>
              </p>

              {/* Buttons */}
              <div className="flex gap-2.5">
                <Button
                  variant="outline"
                  onClick={acceptNecessary}
                  className="flex-1 h-10 text-[13px] font-medium rounded-xl"
                >
                  Bara nödvändiga
                </Button>
                <Button
                  onClick={acceptAll}
                  className="flex-1 h-10 text-[13px] font-semibold rounded-xl"
                >
                  Acceptera alla
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
