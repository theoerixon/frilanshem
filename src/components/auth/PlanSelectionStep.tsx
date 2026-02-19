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

const planMeta: Record<SubscriptionPlanId, {
  icon: typeof Zap;
  gradient: string;
  borderGradient: string;
  glowClass?: string;
  badge?: string;
  badgeGradient?: string;
  accentClass: string;
  selectedRing: string;
  checkmarkBg: string;
  subtitle: string;
}> = {
  bas: {
    icon: Zap,
    gradient: "from-zinc-400 to-zinc-600",
    borderGradient: "linear-gradient(135deg, #71717a 0%, #a1a1aa 50%, #71717a 100%)",
    accentClass: "text-zinc-400",
    selectedRing: "ring-white",
    checkmarkBg: "bg-white",
    subtitle: "Max 3 uppdrag/månad",
  },
  pro: {
    icon: Gem,
    gradient: "from-sky-400 to-cyan-500",
    borderGradient: "linear-gradient(135deg, #0c4a6e 0%, #38bdf8 30%, #7dd3fc 50%, #38bdf8 70%, #0c4a6e 100%)",
    glowClass: "absolute -inset-0.5 bg-gradient-to-r from-sky-500/30 via-cyan-400/30 to-sky-500/30 blur-sm opacity-75",
    badge: "POPULÄRAST",
    badgeGradient: "bg-gradient-to-r from-sky-500 to-cyan-400",
    accentClass: "text-sky-400",
    selectedRing: "ring-sky-400",
    checkmarkBg: "bg-gradient-to-r from-sky-500 to-cyan-400",
    subtitle: "Max 5 uppdrag/månad",
  },
  premium: {
    icon: Crown,
    gradient: "from-amber-400 to-yellow-500",
    borderGradient: "linear-gradient(135deg, #b45309 0%, #fbbf24 30%, #f59e0b 50%, #fbbf24 70%, #b45309 100%)",
    glowClass: "absolute -inset-0.5 bg-gradient-to-r from-amber-500/30 via-yellow-400/30 to-amber-500/30 blur-sm opacity-75",
    badge: "BÄSTA VALET",
    badgeGradient: "bg-gradient-to-r from-amber-500 to-yellow-400",
    accentClass: "text-amber-400",
    selectedRing: "ring-amber-400",
    checkmarkBg: "bg-gradient-to-r from-amber-500 to-yellow-400",
    subtitle: "Obegränsat + Dedikerad kontaktperson",
  },
};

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

  const planOrder: SubscriptionPlanId[] = ["bas", "pro", "premium"];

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
      <div className="grid gap-3">
        {planOrder.map((id, index) => {
          const p = SUBSCRIPTION_PLANS[id];
          const meta = planMeta[id];
          const Icon = meta.icon;
          const isSelected = selectedPlan === id;

          return (
            <motion.button
              key={id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.08 }}
              onClick={() => setSelectedPlan(id)}
              className={cn(
                "relative overflow-hidden rounded-xl p-[1px] text-left transition-all",
                isSelected ? `ring-2 ${meta.selectedRing}` : "hover:ring-1 hover:ring-zinc-600"
              )}
              style={{ background: meta.borderGradient }}
            >
              {meta.glowClass && <div className={meta.glowClass} />}

              <div className="relative bg-zinc-900 rounded-xl p-5">
                {meta.badge && (
                  <div className={cn("absolute -top-0 right-4 text-black text-[10px] font-bold px-2 py-1 rounded-b-md", meta.badgeGradient)}>
                    {meta.badge}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-full bg-gradient-to-br flex items-center justify-center shadow-lg", meta.gradient)}>
                      <Icon className="w-5 h-5 text-black" />
                    </div>
                    <div>
                      <h3 className={cn("text-lg font-bold", id === "bas" ? "text-zinc-200" : meta.accentClass)}>
                        {p.name}
                      </h3>
                      <p className={cn("text-sm", id === "bas" ? "text-zinc-400" : `${meta.accentClass} opacity-70`)}>
                        {meta.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={cn("text-2xl font-bold", id === "bas" ? "text-white" : meta.accentClass)}>
                      {p.price}
                    </span>
                    <span className={cn("text-sm ml-1", id === "bas" ? "text-zinc-400" : `${meta.accentClass} opacity-70`)}>
                      kr/mån
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {p.features.slice(0, 2).map((feature, fi) => (
                    <span
                      key={fi}
                      className={cn(
                        "text-xs px-2 py-1 rounded-full flex items-center gap-1",
                        id === "bas"
                          ? "bg-zinc-800 text-zinc-400"
                          : id === "pro"
                          ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      )}
                    >
                      <Check className="w-3 h-3" />
                      {feature}
                    </span>
                  ))}
                </div>

                {isSelected && (
                  <div className="absolute top-3 right-3" style={{ marginTop: meta.badge ? "20px" : "0" }}>
                    <div className={cn("w-5 h-5 rounded-full flex items-center justify-center", meta.checkmarkBg)}>
                      <Check className="w-3 h-3 text-black" />
                    </div>
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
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
        <a href="/villkor" className="underline hover:text-foreground">användarvillkor</a>{" "}
        och{" "}
        <a href="/integritetspolicy" className="underline hover:text-foreground">integritetspolicy</a>
      </p>
    </div>
  );
};

export default PlanSelectionStep;
