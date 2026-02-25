import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";
import SubscriptionPlanCards from "@/components/SubscriptionPlanCards";
import type { SubscriptionPlanId } from "@/lib/subscriptionPlans";

interface SubscriptionGateProps {
  children: React.ReactNode;
}

export default function SubscriptionGate({ children }: SubscriptionGateProps) {
  const { subscribed, loading } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscribe = async (plan: "bas" | "pro" | "premium") => {
    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-subscription", {
        body: { plan }
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err) {
      console.error("Error creating subscription:", err);
      toast.error("Kunde inte starta prenumerationen. Försök igen.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (subscribed) {
    return <>{children}</>;
  }

  return (
    <div className="relative min-h-[500px]">
      <div className="relative">
        <div className="pointer-events-none select-none" style={{ filter: "blur(8px)", opacity: 0.3 }}>
          {children}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F10]/40 via-[#0F0F10]/70 to-[#0F0F10]/95" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute inset-0 flex items-start justify-center pt-8 px-4 overflow-y-auto"
      >
        <div className="w-full max-w-5xl pb-8">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/5 border border-[#2A2A2E] mb-6"
            >
              <Lock className="w-10 h-10 text-[#A1A1A6]" />
            </motion.div>
            <h2 className="text-2xl md:text-3xl font-semibold text-[#F5F5F7] mb-4">
              Aktivera ditt abonnemang
            </h2>
            <p className="text-[#A1A1A6] max-w-md mx-auto text-base leading-relaxed">
              För att få tillgång till dashboarden och börja ta emot uppdrag behöver du ett aktivt abonnemang.
            </p>
          </div>

          <SubscriptionPlanCards onSelectPlan={(planId) => handleSubscribe(planId)} />
        </div>
      </motion.div>
    </div>
  );
}
