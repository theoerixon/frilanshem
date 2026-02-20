import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogOut, Undo2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo-small.png";

const COUNTDOWN_SECONDS = 3;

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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-background dark:via-background dark:to-background px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md text-center"
      >
        <div className="bg-card rounded-3xl border border-border p-8 shadow-xl">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/20 mb-6"
          >
            <img src={logo} alt="Frilanshem" className="w-10 h-10 object-contain" />
          </motion.div>

          <h1 className="text-2xl font-bold text-foreground mb-2">
            Tack för idag! 👋
          </h1>
          <p className="text-muted-foreground mb-6">
            Du loggas ut från din dashboard om{" "}
            <span className="font-bold text-primary text-lg">{countdown}</span>{" "}
            {countdown === 1 ? "sekund" : "sekunder"}...
          </p>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-muted rounded-full mb-8 overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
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

          <p className="text-xs text-muted-foreground mt-4">
            Vi ses snart igen! Dina uppdrag och profil sparas tryggt.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Logout;
