import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogOut, Undo2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo-small.png";
import SEO from "@/components/SEO";

const COUNTDOWN_SECONDS = 6;

const Logout = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [cancelled, setCancelled] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const loggedOutRef = useRef(false);

  useEffect(() => {
    if (cancelled) return;

    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          if (!loggedOutRef.current) {
            loggedOutRef.current = true;
            signOut().then(() => navigate("/"));
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [cancelled, signOut, navigate]);

  const handleCancel = () => {
    setCancelled(true);
    if (timerRef.current) clearInterval(timerRef.current);
    navigate("/dashboard");
  };

  return (
    <>
      <SEO
        title="Loggar ut"
        description="Du loggas ut från din Frilanshem-dashboard."
        canonical="/logga-ut"
        noindex
      />
      <div className="min-h-screen flex items-center justify-center bg-[#0F0F10] px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md text-center"
      >
        <div className="bg-[#1C1C1E] rounded-3xl border border-[#2A2A2E] p-8 shadow-xl">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/10 border border-white/10 mb-6"
          >
            <img src={logo} alt="Frilanshem" className="w-10 h-10 object-contain" />
          </motion.div>

          <h1 className="text-2xl font-semibold text-[#F5F5F7] mb-2">
            Tack för idag! 👋
          </h1>
          <p className="text-[#A1A1A6] mb-6">
            Du loggas ut från din dashboard om{" "}
            <span className="font-semibold text-[#F5F5F7] text-lg">{countdown}</span>{" "}
            {countdown === 1 ? "sekund" : "sekunder"}...
          </p>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-[#2A2A2E] rounded-full mb-8 overflow-hidden">
            <motion.div
              className="h-full bg-white rounded-full"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: COUNTDOWN_SECONDS, ease: "linear" }}
            />
          </div>

          <Button
            onClick={handleCancel}
            variant="outline"
            size="lg"
            className="w-full gap-2"
          >
            <Undo2 className="w-4 h-4" />
            Ångra – stanna kvar
          </Button>

          <p className="text-xs text-[#A1A1A6] mt-4">
            Vi ses snart igen! Dina uppdrag och profil sparas tryggt.
          </p>
        </div>
      </motion.div>
    </div>
    </>
  );
};

export default Logout;
