import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface TrialBannerProps {
  onFreelancerSignup: () => void;
}

const TrialBanner = ({ onFreelancerSignup }: TrialBannerProps) => {
  return (
    <section className="relative z-10 py-6">
      <div className="container-custom px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-white/10 via-white/5 to-white/10 backdrop-blur-sm border border-white/10 px-6 py-5 md:px-10 md:py-6"
        >
          {/* Shimmer accent */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center md:text-left">
              <Sparkles className="w-5 h-5 text-gold-accent shrink-0 hidden md:block" />
              <p className="text-white text-sm md:text-base font-medium tracking-tight">
                <span className="text-gold-accent font-semibold">30 dagars gratis provperiod</span>
                {" "}— Testa Standard eller Pro utan kostnad. Ingen bindningstid.
              </p>
            </div>

            <motion.button
              onClick={onFreelancerSignup}
              className="shrink-0 inline-flex items-center justify-center h-10 px-6 text-sm font-medium bg-white text-black rounded-full transition-all shadow-[0_4px_16px_rgba(255,255,255,0.1)]"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Kom igång gratis
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TrialBanner;
