import { useState } from "react";
import { Check, Crown, Zap, Loader2, AlertCircle } from "lucide-react";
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
        body: {
          plan: selectedPlan,
          freelancerEmail: userEmail,
          freelancerName: userName,
        },
      });

      if (fnError) {
        throw new Error(fnError.message || "Kunde inte starta betalning");
      }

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
          <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-zinc-300">
            <p className="font-medium text-white mb-1">Viktig information</p>
            <p>
              Du ansvarar själv för fakturering via eget företag (F-skatt). 
              Saknar du företag rekommenderar vi{" "}
              <a href="https://frilansfinans.se" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">
                Frilans Finans
              </a>{" "}
              eller{" "}
              <a href="https://coolcompany.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">
                Cool Company
              </a>.
            </p>
          </div>
        </div>
      </div>

      {/* Plan cards */}
      <div className="grid gap-4">
        {/* Bas Plan */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setSelectedPlan("bas")}
          className={cn(
            "relative overflow-hidden rounded-xl p-[1px] text-left transition-all",
            selectedPlan === "bas" ? "ring-2 ring-white" : "hover:ring-1 hover:ring-zinc-600"
          )}
          style={{
            background: "linear-gradient(135deg, #71717a 0%, #a1a1aa 50%, #71717a 100%)",
          }}
        >
          <div className="relative bg-zinc-900 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-400 to-zinc-600 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-200">Standard</h3>
                  <p className="text-sm text-zinc-400">Max 3 uppdrag/månad</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-white">99</span>
                <span className="text-zinc-400 text-sm ml-1">kr/mån</span>
              </div>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              {SUBSCRIPTION_PLANS.bas.features.slice(0, 2).map((feature, index) => (
                <span key={index} className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-full flex items-center gap-1">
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

        {/* Premium Plan */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          onClick={() => setSelectedPlan("premium")}
          className={cn(
            "relative overflow-hidden rounded-xl p-[1px] text-left transition-all",
            selectedPlan === "premium" ? "ring-2 ring-amber-400" : "hover:ring-1 hover:ring-amber-600/50"
          )}
          style={{
            background: "linear-gradient(135deg, #b45309 0%, #fbbf24 30%, #f59e0b 50%, #fbbf24 70%, #b45309 100%)",
          }}
        >
          {/* Glow effect */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500/30 via-yellow-400/30 to-amber-500/30 blur-sm opacity-75" />
          
          <div className="relative bg-zinc-900 rounded-xl p-5">
            {/* Best choice badge */}
            <div className="absolute -top-0 right-4 bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-[10px] font-bold px-2 py-1 rounded-b-md">
              BÄSTA VALET
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                  <Crown className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h3 className="text-lg font-bold bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
                    Premium
                  </h3>
                  <p className="text-sm text-amber-400/70">Obegränsat + Gemenskapschatt</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
                  249
                </span>
                <span className="text-amber-400/70 text-sm ml-1">kr/mån</span>
              </div>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              {SUBSCRIPTION_PLANS.premium.features.slice(0, 2).map((feature, index) => (
                <span key={index} className="text-xs bg-amber-500/10 text-amber-400 px-2 py-1 rounded-full flex items-center gap-1 border border-amber-500/20">
                  <Check className="w-3 h-3" />
                  {feature}
                </span>
              ))}
            </div>
            
            {selectedPlan === "premium" && (
              <div className="absolute top-3 right-3 mt-5">
                <div className="w-5 h-5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 flex items-center justify-center">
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
        className="w-full h-12 bg-white text-black rounded-full font-medium hover:bg-white/95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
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
        <a href="/villkor" className="underline hover:text-foreground">
          användarvillkor
        </a>{" "}
        och{" "}
        <a href="/integritetspolicy" className="underline hover:text-foreground">
          integritetspolicy
        </a>
      </p>
    </div>
  );
};

export default PlanSelectionStep;
