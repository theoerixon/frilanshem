import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const CookieBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      // Small delay for better UX
      const timer = setTimeout(() => setIsVisible(true), 1000);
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
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
        >
          <div className="container-custom">
            <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 md:p-8 relative">
              <button
                onClick={acceptNecessary}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Stäng"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="flex-shrink-0 hidden md:block">
                  <div className="bg-primary/10 rounded-full p-3">
                    <Cookie className="h-8 w-8 text-primary" />
                  </div>
                </div>

                <div className="flex-1 pr-8 md:pr-0">
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Cookie className="h-5 w-5 text-primary md:hidden" />
                    Vi använder cookies
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Vi använder cookies för att förbättra din upplevelse på vår webbplats. 
                    Genom att klicka på "Acceptera alla" godkänner du användningen av alla cookies. 
                    Läs mer i vår{" "}
                    <Link to="/cookiepolicy" className="text-primary hover:underline">
                      cookiepolicy
                    </Link>
                    .
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <Button
                    variant="outline"
                    onClick={acceptNecessary}
                    className="w-full sm:w-auto"
                  >
                    Endast nödvändiga
                  </Button>
                  <Button
                    onClick={acceptAll}
                    className="w-full sm:w-auto"
                  >
                    Acceptera alla
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
