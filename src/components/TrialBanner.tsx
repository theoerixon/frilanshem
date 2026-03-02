import { motion } from "framer-motion";
import { Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useTrialStatus } from "@/hooks/useTrialStatus";

const TrialBanner = () => {
  const { available, remaining, loading } = useTrialStatus();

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
            <div className="flex items-center justify-center md:justify-start gap-1.5 mt-1.5">
              <Users className="w-3.5 h-3.5 text-[#C9A84C]" />
              <span className="text-xs text-[#C9A84C] font-semibold">
                {remaining} av 500 platser kvar — Erbjudandet gäller tills alla platser är tagna
              </span>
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
