import { motion } from "framer-motion";
import { Lock, CreditCard, Sparkles, CheckCircle2, Crown, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubscription } from "@/hooks/useSubscription";
import { SUBSCRIPTION_PLANS } from "@/lib/subscriptionPlans";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";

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

          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {/* Standard */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="relative bg-[#1C1C1E] rounded-2xl p-6 border border-[#2A2A2E]">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-[#A1A1A6]" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-[#F5F5F7]">Standard</h3>
                  <p className="text-sm text-[#A1A1A6]">Kom igång</p>
                </div>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-[#F5F5F7]">{SUBSCRIPTION_PLANS.bas.price}</span>
                <span className="text-[#A1A1A6]"> kr/mån</span>
              </div>
              <ul className="space-y-2 mb-6">
                {SUBSCRIPTION_PLANS.bas.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#A1A1A6] flex-shrink-0" />
                    <span className="text-[#A1A1A6]">{f}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#A1A1A6] font-medium mb-2">🎉 30 dagars gratis provperiod</p>
              <Button onClick={() => handleSubscribe("bas")} disabled={isProcessing} variant="outline" className="w-full border-[#2A2A2E] text-[#F5F5F7] hover:bg-[#2A2A2E]">
                {isProcessing ? "Laddar..." : "Prova gratis i 30 dagar"}
              </Button>
            </motion.div>

            {/* Pro — Black Premium */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              className="relative bg-[#0A0A0A] rounded-2xl p-6 border border-white/10">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-t-2xl" />
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/[0.03] rounded-full blur-3xl" />
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-white text-black text-xs font-semibold rounded-full">
                  <Sparkles className="w-3 h-3" />
                  Populärast
                </span>
              </div>
              <div className="flex items-center gap-3 mb-4 mt-2">
                <div className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center">
                  <Gem className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white">Pro</h3>
                  <p className="text-sm text-white/40">Mer kapacitet</p>
                </div>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-white">{SUBSCRIPTION_PLANS.pro.price}</span>
                <span className="text-white/40"> kr/mån</span>
              </div>
              <ul className="space-y-2 mb-6">
                {SUBSCRIPTION_PLANS.pro.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-white/70 flex-shrink-0" />
                    <span className="text-white/50">{f}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-white/40 font-medium mb-2">🎉 30 dagars gratis provperiod</p>
              <Button onClick={() => handleSubscribe("pro")} disabled={isProcessing} className="w-full bg-white text-black hover:bg-white/90 hover:shadow-[0_4px_24px_rgba(255,255,255,0.15)]">
                {isProcessing ? "Laddar..." : "Prova gratis i 30 dagar"}
              </Button>
            </motion.div>

            {/* Premium — Golden Exclusive */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="relative bg-gradient-to-b from-[#1A1708] to-[#0F0D06] rounded-2xl p-6 border border-[#C9A84C]/30">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A84C]/50 to-transparent rounded-t-2xl" />
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#C9A84C]/[0.06] rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#C9A84C]/[0.04] rounded-full blur-3xl" />
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black text-xs font-semibold rounded-full">
                  <Crown className="w-3 h-3" />
                  Bästa valet
                </span>
              </div>
              <div className="flex items-center gap-3 mb-4 mt-2">
                <div className="w-10 h-10 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-[#C9A84C]" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent">Premium</h3>
                  <p className="text-sm text-[#C9A84C]/40">Obegränsat</p>
                </div>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent">{SUBSCRIPTION_PLANS.premium.price}</span>
                <span className="text-[#C9A84C]/50"> kr/mån</span>
              </div>
              <ul className="space-y-2 mb-6">
                {SUBSCRIPTION_PLANS.premium.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A84C]/70 flex-shrink-0" />
                    <span className="text-[#C9A84C]/50">{f}</span>
                  </li>
                ))}
              </ul>
              <Button onClick={() => handleSubscribe("premium")} disabled={isProcessing} className="w-full bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black hover:shadow-[0_4px_24px_rgba(201,168,76,0.25)] border-0">
                {isProcessing ? "Laddar..." : "Välj Premium"}
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
