import { motion } from "framer-motion";
import { Sparkles, Clock, Users } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTrialStatus } from "@/hooks/useTrialStatus";

const TrialBanner = () => {
  const [hoursLeft, setHoursLeft] = useState(0);
  const [minutesLeft, setMinutesLeft] = useState(0);
  const { available, remaining, loading } = useTrialStatus();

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

  // Don't render if trial is no longer available or still loading
  if (loading || !available) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl bg-[#1C1C1E] backdrop-blur-sm border border-[#2A2A2E] px-6 py-5 md:px-10 md:py-6"
    >
      <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center md:text-left">
          <Sparkles className="w-5 h-5 text-[#F5F5F7] shrink-0 hidden md:block" />
          <div>
            <p className="text-[#F5F5F7] text-sm md:text-base font-medium tracking-tight">
              <span className="text-white font-semibold">30 dagars gratis provperiod</span>
              {" "}— Testa Standard eller Pro utan kostnad. Ingen bindningstid.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3 mt-1.5">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#C9A84C]" />
                <span className="text-xs text-[#C9A84C] font-semibold">
                  {remaining} av 500 platser kvar
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#A1A1A6]" />
                <span className="text-xs text-[#A1A1A6] font-medium">
                  Erbjudandet gäller idag — {hoursLeft}h {minutesLeft}m kvar
                </span>
              </div>
            </div>
          </div>
        </div>

        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/frilansare/logga-in?mode=signup"
            className="shrink-0 inline-flex items-center justify-center h-10 px-6 text-sm font-semibold bg-white text-black rounded-full shadow-[0_4px_16px_rgba(255,255,255,0.15)] hover:bg-white/90 transition-all"
          >
            Kom igång gratis
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default TrialBanner;
