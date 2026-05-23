import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo-small.png";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";

interface ConfettiPiece {
  id: number;
  x: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  rotation: number;
}

const CONFETTI_COLORS = [
  "#ffffff",
  "#d4d4d4",
  "#a3a3a3",
  "#737373",
  "#404040",
  "#e5e5e5",
  "#171717",
];

function useConfetti(count = 80): ConfettiPiece[] {
  const [pieces] = useState<ConfettiPiece[]>(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 1.2,
      duration: 3 + Math.random() * 2.5,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 5 + Math.random() * 10,
      rotation: Math.random() * 360,
    }))
  );
  return pieces;
}

const VerificationSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const name = searchParams.get("name") || "frilansare";
  const confetti = useConfetti(80);

  const handleContinue = useCallback(() => {
    navigate("/frilansare/logga-in?mode=plan-selection");
  }, [navigate]);

  // Auto-redirect after 6 seconds
  useEffect(() => {
    const timer = setTimeout(handleContinue, 6000);
    return () => clearTimeout(timer);
  }, [handleContinue]);

  return (
    <PageTransition>
      <SEO
        title="Konto verifierat"
        description="Ditt frilansarkonto på Frilanshem är verifierat. Du kan nu börja ta emot uppdrag."
        canonical="/verifierad"
        noindex
      />
      <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden px-4">
        {/* Confetti layer */}
        <div className="fixed inset-0 pointer-events-none z-50">
          {confetti.map((piece) => (
            <motion.div
              key={piece.id}
              className="absolute rounded-sm"
              style={{
                left: `${piece.x}%`,
                top: -20,
                width: piece.size,
                height: piece.size * 0.6,
                backgroundColor: piece.color,
                rotate: piece.rotation,
              }}
              initial={{ y: -20, opacity: 1 }}
              animate={{
                y: "110vh",
                opacity: [1, 1, 0.8, 0],
                rotate: piece.rotation + 720,
                x: [0, (Math.random() - 0.5) * 100, (Math.random() - 0.5) * 60],
              }}
              transition={{
                duration: piece.duration,
                delay: piece.delay,
                ease: "linear",
              }}
            />
          ))}
        </div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-full max-w-md text-center z-10"
        >
          <div className="bg-[#1C1C1E] rounded-3xl border border-[#2A2A2E] p-8 md:p-10 shadow-xl relative">
            {/* Sparkle accents */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, type: "spring" }}
              className="absolute -top-3 -right-3"
            >
              <Sparkles className="w-8 h-8 text-[#A1A1A6]" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, type: "spring" }}
              className="absolute -bottom-2 -left-2"
            >
              <Sparkles className="w-6 h-6 text-[#A1A1A6]/40" />
            </motion.div>

            {/* Success icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 200, damping: 12 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/10 border-2 border-white/20 mb-6"
            >
              <CheckCircle className="w-10 h-10 text-[#F5F5F7]" />
            </motion.div>

            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-4"
            >
              <img src={logo} alt="Frilanshem" className="h-8 w-8 mx-auto mb-4 object-contain" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="text-2xl md:text-3xl font-semibold text-[#F5F5F7] mb-2"
            >
              Välkommen, {name.split(" ")[0]}! 🎉
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 }}
              className="text-[#A1A1A6] mb-2"
            >
              Din e-post har verifierats framgångsrikt.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75 }}
              className="text-sm text-[#A1A1A6]/70 mb-8"
            >
              Nästa steg: välj ett abonnemang för att börja ta emot uppdrag.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85 }}
            >
              <Button
                onClick={handleContinue}
                size="lg"
                className="w-full gap-2 rounded-full"
              >
                Välj abonnemang
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="text-xs text-[#A1A1A6] mt-4"
            >
              Du omdirigeras automatiskt om några sekunder...
            </motion.p>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
};

export default VerificationSuccess;
