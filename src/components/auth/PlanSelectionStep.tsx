import { useState } from "react";
import { Check, Crown, Rocket, Gem, Loader2, AlertCircle, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { SUBSCRIPTION_PLANS, SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useTrialStatus } from "@/hooks/useTrialStatus";
import EmbeddedSubscriptionCheckout from "@/components/subscription/EmbeddedSubscriptionCheckout";
import { hasEmbeddedCheckout } from "@/lib/stripeClient";

interface PlanSelectionStepProps {
  userEmail: string;
  userName: string;
}

const PlanSelectionStep = ({ userEmail, userName }: PlanSelectionStepProps) => {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const { available: trialAvailable, remaining: trialRemaining } = useTrialStatus();

  const handleContinueToPayment = async () => {
    if (!selectedPlan) return;
    if (hasEmbeddedCheckout()) { setShowCheckout(true); return; }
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

  if (showCheckout && selectedPlan) {
    return (
      <EmbeddedSubscriptionCheckout
        plan={selectedPlan}
        freelancerName={userName}
        onBack={() => setShowCheckout(false)}
      />
    );
  }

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

        {/* ── Standard ── Silver metal ── */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setSelectedPlan("bas")}
          className={cn(
            "relative rounded-xl p-[1px] text-left transition-all",
            selectedPlan === "bas" ? "ring-2 ring-white/60" : "hover:ring-1 hover:ring-zinc-600"
          )}
        >
          {/* Silver shimmer border */}
          <div
            className="absolute inset-0 rounded-xl animate-shimmer-white opacity-70"
            style={{
              background: "linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.2) 25%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.2) 75%, rgba(255,255,255,0.08) 100%)",
              backgroundSize: "200% 100%",
            }}
          />
          <div className="relative metal-silver rounded-xl p-5 overflow-hidden">
            {/* Top light line */}
            <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black/[0.08] border border-black/[0.06] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
                  <Rocket className="w-5 h-5 text-[#333]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1A1A1A]">Standard</h3>
                  <p className="text-sm text-[#555]">Max 3 uppdrag/månad</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-[#1A1A1A]">{SUBSCRIPTION_PLANS.bas.price}</span>
                <span className="text-sm ml-1 text-[#555]">kr/mån</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 relative z-10">
              {SUBSCRIPTION_PLANS.bas.features.slice(0, 2).map((feature, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-full flex items-center gap-1 bg-black/[0.06] text-[#444]">
                  <Check className="w-3 h-3" />
                  {feature}
                </span>
              ))}
            </div>
            {selectedPlan === "bas" && (
              <div className="absolute top-3 right-3 z-10">
                <div className="w-5 h-5 rounded-full bg-[#1A1A1A] flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              </div>
            )}
          </div>
        </motion.button>

        {/* ── Pro ── Deep Black Premium ── */}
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
              background: "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.12) 80%, rgba(255,255,255,0.04) 100%)",
              backgroundSize: "200% 100%",
            }}
          />
          <div className="relative metal-dark rounded-xl p-5 overflow-hidden">
            {/* Top light line */}
            <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/[0.03] rounded-full blur-3xl" />
            <div className="absolute -top-0 right-4 bg-white text-black text-[10px] font-bold px-3 py-1 rounded-b-md z-20 tracking-[0.1em] flex items-center gap-1 shadow-[0_4px_12px_rgba(255,255,255,0.1)]">
              <Sparkles className="w-3 h-3" />
              POPULÄRAST
            </div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.05)]">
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

        {/* ── Premium ── Golden Exclusive ── */}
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
              background: "linear-gradient(90deg, rgba(201,168,76,0.08) 0%, rgba(201,168,76,0.25) 20%, rgba(232,212,139,0.45) 50%, rgba(201,168,76,0.25) 80%, rgba(201,168,76,0.08) 100%)",
              backgroundSize: "200% 100%",
            }}
          />
          <div className="relative metal-gold rounded-xl p-5 overflow-hidden">
            {/* Top light line */}
            <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-[#C9A84C]/50 to-transparent" />
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#C9A84C]/[0.06] rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#C9A84C]/[0.04] rounded-full blur-3xl" />
            <div className="absolute -top-0 right-4 bg-gradient-to-r from-[#F5E6B0] to-[#E8D48B] text-[#2A2010] text-[10px] font-bold px-3 py-1 rounded-b-md z-20 tracking-[0.1em] flex items-center gap-1 shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
              <Crown className="w-3 h-3" />
              BÄSTA VALET
            </div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black/[0.08] border border-black/[0.06] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
                  <Crown className="w-5 h-5 text-[#3D2E0A]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1A1A1A]">Premium</h3>
                  <p className="text-sm text-[#4A3B12]">Obegränsat + Dedikerad kontaktperson</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-[#1A1A1A]">{SUBSCRIPTION_PLANS.premium.price}</span>
                <span className="text-sm ml-1 text-[#4A3B12]">kr/mån</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 relative z-10">
              {SUBSCRIPTION_PLANS.premium.features.slice(0, 2).map((feature, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-full flex items-center gap-1 bg-black/[0.08] text-[#3D2E0A] border border-black/[0.06]">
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
