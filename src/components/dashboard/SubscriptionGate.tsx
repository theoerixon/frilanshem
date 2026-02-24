import { motion } from "framer-motion";
import { Lock, CreditCard, Sparkles, Check, Crown, Gem, Zap } from "lucide-react";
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

          <div className="grid md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {/* Standard — Silver */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="relative rounded-2xl p-[1px]">
              <div
                className="absolute inset-0 rounded-2xl animate-shimmer-white opacity-50"
                style={{
                  background: "linear-gradient(90deg, rgba(161,161,166,0.05) 0%, rgba(161,161,166,0.12) 25%, rgba(200,200,210,0.22) 50%, rgba(161,161,166,0.12) 75%, rgba(161,161,166,0.05) 100%)",
                  backgroundSize: "200% 100%",
                }}
              />
              <div className="relative bg-gradient-to-b from-[#1A1A1D] to-[#131315] rounded-2xl p-6 overflow-hidden">
                <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/[0.02] rounded-full blur-3xl" />
                <div className="absolute top-0 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                <div className="flex items-center gap-3 mb-4 relative z-10">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3A3A3E] to-[#2A2A2E] border border-white/[0.08] flex items-center justify-center">
                    <Zap className="w-5 h-5 text-[#C8C8CC]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-[#E8E8ED]">Standard</h3>
                    <p className="text-xs text-[#7A7A80]">Kom igång</p>
                  </div>
                </div>
                <div className="mb-4 relative z-10">
                  <span className="text-3xl font-bold text-[#E8E8ED]">{SUBSCRIPTION_PLANS.bas.price}</span>
                  <span className="text-sm text-[#7A7A80] ml-1">kr/mån</span>
                </div>
                <div className="w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent mb-4" />
                <ul className="space-y-2.5 mb-5 relative z-10">
                  {SUBSCRIPTION_PLANS.bas.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-4 h-4 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 h-2.5 text-[#A1A1A6]" />
                      </div>
                      <span className="text-[#8A8A90]">{f}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[#7A7A80] font-medium mb-2 relative z-10">🎉 30 dagars gratis provperiod</p>
                <Button onClick={() => handleSubscribe("bas")} disabled={isProcessing} variant="outline" className="w-full border-white/[0.08] text-[#E8E8ED] hover:bg-white/[0.06] relative z-10">
                  {isProcessing ? "Laddar..." : "Prova gratis i 30 dagar"}
                </Button>
              </div>
            </motion.div>

            {/* Pro — Black Premium */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              className="relative rounded-2xl p-[1px]">
              <div
                className="absolute inset-0 rounded-2xl animate-shimmer-white"
                style={{
                  background: "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.12) 80%, rgba(255,255,255,0.04) 100%)",
                  backgroundSize: "200% 100%",
                }}
              />
              <div className="relative bg-gradient-to-b from-[#0C0C0C] to-[#060606] rounded-2xl p-6 overflow-hidden">
                <div className="absolute -top-24 -right-24 w-52 h-52 bg-white/[0.025] rounded-full blur-3xl" />
                <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-white text-black text-xs font-bold rounded-full tracking-wider shadow-[0_4px_12px_rgba(255,255,255,0.1)]">
                    <Sparkles className="w-3 h-3" />
                    Populärast
                  </span>
                </div>
                <div className="flex items-center gap-3 mb-4 mt-2 relative z-10">
                  <div className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                    <Gem className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-white">Pro</h3>
                    <p className="text-xs text-white/30">Mer kapacitet</p>
                  </div>
                </div>
                <div className="mb-4 relative z-10">
                  <span className="text-3xl font-bold text-white">{SUBSCRIPTION_PLANS.pro.price}</span>
                  <span className="text-sm text-white/30 ml-1">kr/mån</span>
                </div>
                <div className="w-full h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent mb-4" />
                <ul className="space-y-2.5 mb-5 relative z-10">
                  {SUBSCRIPTION_PLANS.pro.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-4 h-4 rounded-full bg-white/[0.08] flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 h-2.5 text-white/80" />
                      </div>
                      <span className="text-white/45">{f}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-white/35 font-medium mb-2 relative z-10">🎉 30 dagars gratis provperiod</p>
                <Button onClick={() => handleSubscribe("pro")} disabled={isProcessing} className="w-full bg-white text-black hover:bg-white/90 hover:shadow-[0_4px_24px_rgba(255,255,255,0.18)] relative z-10">
                  {isProcessing ? "Laddar..." : "Prova gratis i 30 dagar"}
                </Button>
              </div>
            </motion.div>

            {/* Premium — Golden Exclusive */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="relative rounded-2xl p-[1px]">
              <div
                className="absolute inset-0 rounded-2xl animate-shimmer-gold"
                style={{
                  background: "linear-gradient(90deg, rgba(201,168,76,0.08) 0%, rgba(201,168,76,0.25) 20%, rgba(232,212,139,0.45) 50%, rgba(201,168,76,0.25) 80%, rgba(201,168,76,0.08) 100%)",
                  backgroundSize: "200% 100%",
                }}
              />
              <div className="relative bg-gradient-to-b from-[#1A1708] to-[#0D0B04] rounded-2xl p-6 overflow-hidden">
                <div className="absolute -top-24 -right-24 w-52 h-52 bg-[#C9A84C]/[0.05] rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-[#C9A84C]/[0.035] rounded-full blur-3xl" />
                <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-[#C9A84C]/40 to-transparent" />
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black text-xs font-bold rounded-full tracking-wider shadow-[0_4px_12px_rgba(201,168,76,0.2)]">
                    <Crown className="w-3 h-3" />
                    Bästa valet
                  </span>
                </div>
                <div className="flex items-center gap-3 mb-4 mt-2 relative z-10">
                  <div className="w-10 h-10 rounded-full bg-[#C9A84C]/[0.08] border border-[#C9A84C]/[0.15] flex items-center justify-center shadow-[0_2px_8px_rgba(201,168,76,0.15)]">
                    <Crown className="w-5 h-5 text-[#C9A84C]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent">Premium</h3>
                    <p className="text-xs text-[#C9A84C]/30">Obegränsat</p>
                  </div>
                </div>
                <div className="mb-4 relative z-10">
                  <span className="text-3xl font-bold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent">{SUBSCRIPTION_PLANS.premium.price}</span>
                  <span className="text-sm text-[#C9A84C]/40 ml-1">kr/mån</span>
                </div>
                <div className="w-full h-px bg-gradient-to-r from-transparent via-[#C9A84C]/[0.12] to-transparent mb-4" />
                <ul className="space-y-2.5 mb-5 relative z-10">
                  {SUBSCRIPTION_PLANS.premium.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-4 h-4 rounded-full bg-[#C9A84C]/[0.08] flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 h-2.5 text-[#C9A84C]/70" />
                      </div>
                      <span className="text-[#C9A84C]/45">{f}</span>
                    </li>
                  ))}
                </ul>
                <Button onClick={() => handleSubscribe("premium")} disabled={isProcessing} className="w-full bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black hover:shadow-[0_4px_24px_rgba(201,168,76,0.28)] border-0 relative z-10">
                  {isProcessing ? "Laddar..." : "Välj Premium"}
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
