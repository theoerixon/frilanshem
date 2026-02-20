import { motion } from "framer-motion";
import { Sparkles, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const TrialBanner = () => {
  // Urgency: show a "limited time" countdown that resets daily
  const [hoursLeft, setHoursLeft] = useState(0);
  const [minutesLeft, setMinutesLeft] = useState(0);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);
      const diff = endOfDay.getTime() - now.getTime();
      setHoursLeft(Math.floor(diff / (1000 * 60 * 60)));
      setMinutesLeft(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)));
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-amber-500/10 backdrop-blur-sm border border-amber-500/20 px-6 py-5 md:px-10 md:py-6"
    >
      {/* Shimmer */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-amber-400/5 to-transparent" />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center md:text-left">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 hidden md:block" />
          <div>
            <p className="text-white text-sm md:text-base font-medium tracking-tight">
              <span className="text-amber-400 font-semibold">30 dagars gratis provperiod</span>
              {" "}— Testa Standard eller Pro utan kostnad. Ingen bindningstid.
            </p>
            <div className="flex items-center justify-center md:justify-start gap-1.5 mt-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400/70 animate-pulse" />
              <span className="text-xs text-amber-300/70 font-medium">
                Erbjudandet gäller idag —{" "}
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block min-w-[4ch] text-amber-300 font-semibold animate-pulse">{hoursLeft}h {minutesLeft}m</span>
                  kvar
                </span>
              </span>
            </div>
          </div>
        </div>

        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/frilansare/logga-in?mode=signup"
            className="shrink-0 inline-flex items-center justify-center h-10 px-6 text-sm font-semibold bg-gradient-to-r from-amber-400 to-amber-500 text-black rounded-full shadow-[0_4px_16px_rgba(245,158,11,0.3)] hover:shadow-[0_4px_24px_rgba(245,158,11,0.5)] transition-shadow"
          >
            Kom igång gratis
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default TrialBanner;
