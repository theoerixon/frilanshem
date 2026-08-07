import { motion } from "framer-motion";
import logo from "@/assets/logo-small.png";

interface GreetingOverlayProps {
  title: string;
  subtitle?: string;
}

/**
 * Fullscreen, premium greeting overlay used for login welcome and logout farewell.
 */
const GreetingOverlay = ({ title, subtitle }: GreetingOverlayProps) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      // pointer-events-none so a fading overlay can never swallow taps
      className="pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-[#0F0F10] px-6"
    >

      {/* Soft radial glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(60% 40% at 50% 40%, rgba(255,255,255,0.07) 0%, rgba(15,15,16,0) 70%)",
        }}
      />

      <div className="relative text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-7 inline-flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/[0.06]"
        >
          <img src={logo} alt="Frilanshem" className="h-9 w-9 object-contain" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="text-[28px] md:text-4xl font-semibold tracking-tight text-[#F5F5F7]"
        >
          {title}
        </motion.h1>

        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 text-[15px] md:text-base text-[#A1A1A6]"
          >
            {subtitle}
          </motion.p>
        )}

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.8, delay: 0.3, ease: "linear" }}
          className="mx-auto mt-9 h-px w-40 origin-left bg-gradient-to-r from-transparent via-white/50 to-transparent"
        />
      </div>
    </motion.div>
  );
};

export default GreetingOverlay;
