import { useState } from "react";
import { Check, Crown, Zap, Gem, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { SUBSCRIPTION_PLANS, SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface PlanSelectionStepProps {
  userEmail: string;
  userName: string;
}

const PlanSelectionStep = ({ userEmail, userName }: PlanSelectionStepProps) => {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinueToPayment = async () => {
    if (!selectedPlan) return;
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("create-subscription", {
        body: { plan: selectedPlan, freelancerEmail: userEmail, freelancerName: userName },
      });
      if (fnError) throw new Error(fnError.message || "Kunde inte starta betalning");
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Ingen checkout-URL mottogs");
      }
    } catch (err) {
      console.error("Error creating subscription:", err);
      setError(err instanceof Error ? err.message : "Ett fel uppstod. Försök igen.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Info banner */}
      <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-[#C9A84C] flex-shrink-0 mt-0.5" />
          <div className="text-sm text-zinc-300">
            <p className="font-medium text-white mb-1">Viktig information</p>
            <p>
              Du ansvarar själv för fakturering via eget företag (F-skatt).
              Saknar du företag rekommenderar vi{" "}
              <a href="https://frilansfinans.se" target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] hover:underline">
                Frilans Finans
              </a>{" "}
              eller{" "}
              <a href="https://coolcompany.com" target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] hover:underline">
                Cool Company
              </a>.
            </p>
          </div>
        </div>
      </div>

      {/* Plan cards */}
      <div className="grid gap-3">
        {/* Standard */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setSelectedPlan("bas")}
          className={cn(
            "relative overflow-hidden rounded-xl border border-[#2A2A2E] text-left transition-all",
            selectedPlan === "bas" ? "ring-2 ring-white" : "hover:ring-1 hover:ring-zinc-600"
          )}
        >
          <div className="relative bg-[#1C1C1E] rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-[#A1A1A6]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#F5F5F7]">Standard</h3>
                  <p className="text-sm text-[#A1A1A6]">Max 3 uppdrag/månad</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-[#F5F5F7]">{SUBSCRIPTION_PLANS.bas.price}</span>
                <span className="text-sm ml-1 text-[#A1A1A6]">kr/mån</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUBSCRIPTION_PLANS.bas.features.slice(0, 2).map((feature, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-full flex items-center gap-1 bg-[#2A2A2E] text-[#A1A1A6]">
                  <Check className="w-3 h-3" />
                  {feature}
                </span>
              ))}
            </div>
            {selectedPlan === "bas" && (
              <div className="absolute top-3 right-3">
                <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
                  <Check className="w-3 h-3 text-black" />
                </div>
              </div>
            )}
          </div>
        </motion.button>

        {/* Pro — Black Premium with shimmer */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          onClick={() => setSelectedPlan("pro")}
          className={cn(
            "relative rounded-xl p-[1px] text-left transition-all",
            selectedPlan === "pro" ? "ring-2 ring-white" : "hover:ring-1 hover:ring-zinc-600"
          )}
        >
          {/* Shimmer border */}
          <div
            className="absolute inset-0 rounded-xl animate-shimmer-white"
            style={{
              background: "linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.15) 75%, rgba(255,255,255,0.05) 100%)",
              backgroundSize: "200% 100%",
            }}
          />
          <div className="relative bg-[#0A0A0A] rounded-xl p-5 overflow-hidden">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/[0.03] rounded-full blur-3xl" />
            <div className="absolute -top-0 right-4 bg-white text-black text-[10px] font-bold px-2 py-1 rounded-b-md z-10">
              POPULÄRAST
            </div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center">
                  <Gem className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Pro</h3>
                  <p className="text-sm text-white/40">Max 5 uppdrag/månad</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-white">{SUBSCRIPTION_PLANS.pro.price}</span>
                <span className="text-sm ml-1 text-white/40">kr/mån</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 relative z-10">
              {SUBSCRIPTION_PLANS.pro.features.slice(0, 2).map((feature, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-full flex items-center gap-1 bg-white/[0.06] text-white/60 border border-white/10">
                  <Check className="w-3 h-3" />
                  {feature}
                </span>
              ))}
            </div>
            {selectedPlan === "pro" && (
              <div className="absolute top-3 right-3 z-10" style={{ marginTop: "20px" }}>
                <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
                  <Check className="w-3 h-3 text-black" />
                </div>
              </div>
            )}
          </div>
        </motion.button>

        {/* Premium — Golden Exclusive with shimmer */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16 }}
          onClick={() => setSelectedPlan("premium")}
          className={cn(
            "relative rounded-xl p-[1px] text-left transition-all",
            selectedPlan === "premium" ? "ring-2 ring-[#C9A84C]/60" : "hover:ring-1 hover:ring-[#C9A84C]/30"
          )}
        >
          {/* Golden shimmer border */}
          <div
            className="absolute inset-0 rounded-xl animate-shimmer-gold"
            style={{
              background: "linear-gradient(90deg, rgba(201,168,76,0.1) 0%, rgba(201,168,76,0.3) 25%, rgba(232,212,139,0.5) 50%, rgba(201,168,76,0.3) 75%, rgba(201,168,76,0.1) 100%)",
              backgroundSize: "200% 100%",
            }}
          />
          <div className="relative bg-gradient-to-b from-[#1A1708] to-[#0F0D06] rounded-xl p-5 overflow-hidden">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#C9A84C]/[0.06] rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#C9A84C]/[0.04] rounded-full blur-3xl" />
            <div className="absolute -top-0 right-4 bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black text-[10px] font-bold px-2 py-1 rounded-b-md z-10">
              BÄSTA VALET
            </div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-[#C9A84C]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent">Premium</h3>
                  <p className="text-sm text-[#C9A84C]/40">Obegränsat + Dedikerad kontaktperson</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent">{SUBSCRIPTION_PLANS.premium.price}</span>
                <span className="text-sm ml-1 text-[#C9A84C]/50">kr/mån</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 relative z-10">
              {SUBSCRIPTION_PLANS.premium.features.slice(0, 2).map((feature, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-full flex items-center gap-1 bg-[#C9A84C]/10 text-[#C9A84C]/70 border border-[#C9A84C]/20">
                  <Check className="w-3 h-3" />
                  {feature}
                </span>
              ))}
            </div>
            {selectedPlan === "premium" && (
              <div className="absolute top-3 right-3 z-10" style={{ marginTop: "20px" }}>
                <div className="w-5 h-5 rounded-full bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] flex items-center justify-center">
                  <Check className="w-3 h-3 text-black" />
                </div>
              </div>
            )}
          </div>
        </motion.button>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-center">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Continue button */}
      <button
        type="button"
        onClick={handleContinueToPayment}
        disabled={!selectedPlan || isLoading}
        className={cn(
          "w-full h-12 rounded-full font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
          selectedPlan === "premium"
            ? "bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black hover:shadow-[0_4px_24px_rgba(201,168,76,0.25)]"
            : "bg-white text-black hover:bg-white/95 shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
        )}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Går till betalning...
          </>
        ) : (
          "Fortsätt till betalning"
        )}
      </button>

      <p className="text-xs text-center text-muted-foreground">
        Genom att fortsätta godkänner du våra{" "}
        <a href="/villkor" className="underline hover:text-foreground">användarvillkor</a>{" "}
        och{" "}
        <a href="/integritetspolicy" className="underline hover:text-foreground">integritetspolicy</a>
      </p>
    </div>
  );
};

export default PlanSelectionStep;
