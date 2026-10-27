import { motion } from "framer-motion";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";
import SubscriptionPlanCards from "@/components/SubscriptionPlanCards";
import EmbeddedSubscriptionCheckout from "@/components/subscription/EmbeddedSubscriptionCheckout";
import { hasEmbeddedCheckout } from "@/lib/stripeClient";

interface SubscriptionGateProps {
  children: React.ReactNode;
}

export default function SubscriptionGate({ children }: SubscriptionGateProps) {
  const { subscribed, loading, trialEligible } = useSubscription();
  const { user } = useAuth();
  const [, setIsProcessing] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<"bas" | "pro" | "premium" | null>(null);

  const handleSubscribe = async (plan: "bas" | "pro" | "premium") => {
    if (!user?.email) {
      toast.error("Du måste vara inloggad för att välja abonnemang.");
      return;
    }
    if (hasEmbeddedCheckout()) { setCheckoutPlan(plan); return; }
    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-subscription", {
        body: { plan, freelancerEmail: user.email },
      });
      if (error) throw error;
      if (data?.url) window.open(data.url, "_blank");
    } catch (err) {
      console.error("Error creating subscription:", err);
      toast.error("Kunde inte starta prenumerationen. Försök igen.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[300px] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (subscribed) return <>{children}</>;

  if (checkoutPlan) {
    return <EmbeddedSubscriptionCheckout plan={checkoutPlan} onBack={() => setCheckoutPlan(null)} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-5"
    >
      <div className="text-center">
        <h2 className="text-xl md:text-2xl font-semibold text-[#F5F5F7] mb-1">
          {trialEligible ? "Aktivera ditt abonnemang" : "Starta ett abonnemang för att fortsätta"}
        </h2>
        <p className="text-sm text-[#A1A1A6]">
          {trialEligible ? "Välj en plan för att få tillgång till uppdragen." : "Kontot är inte längre berättigat till en gratis provperiod. Välj en plan för att fortsätta ta uppdrag."}
        </p>
      </div>
      <SubscriptionPlanCards onSelectPlan={(planId) => handleSubscribe(planId)} trialEligible={trialEligible} />
    </motion.div>
  );
}
