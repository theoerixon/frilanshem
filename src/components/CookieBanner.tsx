import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const CookieBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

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
        <>
          {/* Subtle backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[49] bg-black/30 backdrop-blur-[2px]"
            onClick={acceptNecessary}
          />

          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", damping: 30, stiffness: 350 }}
            className="fixed bottom-4 left-4 right-4 md:bottom-6 md:left-auto md:right-6 z-50 md:max-w-md"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a]/95 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)]">
              {/* Decorative gradient line */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

              <button
                onClick={acceptNecessary}
                className="absolute top-3 right-3 p-1 rounded-full text-white/30 hover:text-white/70 hover:bg-white/5 transition-all duration-200"
                aria-label="Stäng"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="p-5 md:p-6">
                <div className="flex items-start gap-3.5 mb-4">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-white/10 to-white/[0.03] border border-white/10 flex items-center justify-center">
                      <Shield className="h-4 w-4 text-white/70" />
                    </div>
                  </div>
                  <div className="flex-1 pr-4">
                    <h3 className="text-sm font-semibold text-white tracking-tight mb-1">
                      Din integritet
                    </h3>
                    <p className="text-[13px] leading-relaxed text-white/50">
                      Vi använder cookies för att förbättra din upplevelse.{" "}
                      <Link
                        to="/cookiepolicy"
                        className="text-white/70 hover:text-white underline underline-offset-2 decoration-white/20 hover:decoration-white/50 transition-colors"
                      >
                        Läs mer
                      </Link>
                    </p>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <Button
                    variant="ghost"
                    onClick={acceptNecessary}
                    className="flex-1 h-9 text-[13px] font-medium text-white/50 hover:text-white hover:bg-white/5 border border-white/[0.06] rounded-xl transition-all duration-200"
                  >
                    Nödvändiga
                  </Button>
                  <Button
                    onClick={acceptAll}
                    className="flex-1 h-9 text-[13px] font-medium bg-white text-black hover:bg-white/90 rounded-xl shadow-[0_2px_12px_rgba(255,255,255,0.1)] transition-all duration-200"
                  >
                    Acceptera alla
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
