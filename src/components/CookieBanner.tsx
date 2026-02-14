import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, Shield, X } from "lucide-react";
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
        <motion.div
          initial={{ y: 60, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 60, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", damping: 26, stiffness: 300, delay: 0.1 }}
          className="fixed bottom-4 left-4 right-4 md:bottom-8 md:left-auto md:right-8 z-50 md:max-w-[420px]"
        >
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0c0c0f]/[0.97] backdrop-blur-3xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.04),inset_0_1px_0_rgba(255,255,255,0.06)]">
            {/* Top shimmer accent */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            
            {/* Subtle glow effect */}
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <button
              onClick={acceptNecessary}
              className="absolute top-4 right-4 p-1.5 rounded-full text-white/20 hover:text-white/60 hover:bg-white/5 transition-all duration-300 z-10"
              aria-label="Stäng"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <div className="relative p-6 md:p-7">
              {/* Icon + Title row */}
              <div className="flex items-center gap-3 mb-3.5">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10 flex items-center justify-center shadow-[0_4px_12px_rgba(var(--primary),0.1)]">
                  <Cookie className="h-[18px] w-[18px] text-primary/80" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-white tracking-tight leading-none">
                    Cookies & integritet
                  </h3>
                  <div className="flex items-center gap-1 mt-1">
                    <Shield className="h-3 w-3 text-emerald-400/60" />
                    <span className="text-[11px] text-emerald-400/60 font-medium">GDPR-kompatibel</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-[13px] leading-[1.6] text-white/40 mb-5 pr-6">
                Vi använder cookies för att ge dig bästa möjliga upplevelse och anpassa innehåll.{" "}
                <Link
                  to="/cookiepolicy"
                  className="text-white/60 hover:text-white underline underline-offset-[3px] decoration-white/15 hover:decoration-white/40 transition-colors duration-300"
                >
                  Läs vår cookiepolicy
                </Link>
              </p>

              {/* Buttons */}
              <div className="flex gap-2.5">
                <Button
                  variant="ghost"
                  onClick={acceptNecessary}
                  className="flex-1 h-10 text-[13px] font-medium text-white/40 hover:text-white/80 hover:bg-white/[0.04] border border-white/[0.06] hover:border-white/[0.1] rounded-xl transition-all duration-300"
                >
                  Bara nödvändiga
                </Button>
                <Button
                  onClick={acceptAll}
                  className="flex-1 h-10 text-[13px] font-semibold bg-white text-[#0c0c0f] hover:bg-white/90 rounded-xl shadow-[0_4px_16px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.3)] hover:shadow-[0_4px_20px_rgba(255,255,255,0.12)] transition-all duration-300"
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
