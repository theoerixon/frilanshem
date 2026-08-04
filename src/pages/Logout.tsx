import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import GreetingOverlay from "@/components/GreetingOverlay";
import SEO from "@/components/SEO";

const Logout = () => {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const doneRef = useRef(false);
  const firstName = profile?.full_name?.split(" ")[0];

  useEffect(() => {
    if (doneRef.current) return;
    doneRef.current = true;

    const timer = setTimeout(async () => {
      await signOut();
      navigate("/", { replace: true });
    }, 2200);

    return () => clearTimeout(timer);
  }, [signOut, navigate]);

  return (
    <>
      <SEO
        title="Loggar ut"
        description="Du loggas ut från din Frilanshem-dashboard."
        canonical="/logga-ut"
        noindex
      />
      <AnimatePresence>
        <GreetingOverlay
          title={firstName ? `Vi ses snart, ${firstName}!` : "Vi ses snart!"}
          subtitle="Du loggas ut. Dina uppdrag och din profil sparas tryggt."
        />
      </AnimatePresence>
    </>
  );
};

export default Logout;
