import { Check, Crown, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { SUBSCRIPTION_PLANS, SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { cn } from "@/lib/utils";

interface SubscriptionPlanCardsProps {
  selectedPlan?: SubscriptionPlanId;
  onSelectPlan?: (planId: SubscriptionPlanId) => void;
  currentPlan?: SubscriptionPlanId | null;
  showSelectButton?: boolean;
}

const SubscriptionPlanCards = ({
  selectedPlan,
  onSelectPlan,
  currentPlan,
  showSelectButton = true,
}: SubscriptionPlanCardsProps) => {
  return (
    <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
      {/* Bas Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={cn(
          "relative overflow-hidden rounded-2xl p-[1px]",
          selectedPlan === "bas" ? "ring-2 ring-white" : ""
        )}
        style={{
          background: "linear-gradient(135deg, #71717a 0%, #a1a1aa 50%, #71717a 100%)",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-50" />
        <div className="relative h-full bg-[#18181b] rounded-2xl p-8">
          {/* Silver metallic shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-400/5 via-transparent to-zinc-600/5 rounded-2xl" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-400 to-zinc-600 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-zinc-200">Standard</h3>
              </div>
              {currentPlan === "bas" && (
                <span className="text-xs font-medium bg-zinc-700 text-zinc-300 px-3 py-1 rounded-full">
                  Din plan
                </span>
              )}
            </div>

            <div className="mb-6">
              <span className="text-4xl font-bold text-white">99</span>
              <span className="text-zinc-400 ml-1">kr/månad</span>
              <p className="text-xs text-zinc-500 mt-1">Inkl. 25% moms</p>
            </div>

            <ul className="space-y-3 mb-8">
              {SUBSCRIPTION_PLANS.bas.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-zinc-400 flex-shrink-0 mt-0.5" />
                  <span className="text-zinc-300 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            {showSelectButton && (
              <button
                onClick={() => onSelectPlan?.("bas")}
                disabled={currentPlan === "bas"}
                className={cn(
                  "w-full py-3 px-6 rounded-full font-medium transition-all",
                  currentPlan === "bas"
                    ? "bg-zinc-700 text-zinc-400 cursor-not-allowed"
                    : selectedPlan === "bas"
                    ? "bg-white text-black"
                    : "bg-zinc-700 text-white hover:bg-zinc-600"
                )}
              >
                {currentPlan === "bas" ? "Aktiv" : selectedPlan === "bas" ? "Vald" : "Välj Standard"}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Premium Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={cn(
          "relative overflow-hidden rounded-2xl p-[1px]",
          selectedPlan === "premium" ? "ring-2 ring-amber-400" : ""
        )}
        style={{
          background: "linear-gradient(135deg, #b45309 0%, #fbbf24 30%, #f59e0b 50%, #fbbf24 70%, #b45309 100%)",
        }}
      >
        {/* Glowing effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/50 via-yellow-400/50 to-amber-500/50 blur-lg opacity-75" />
        
        <div className="relative h-full bg-[#18181b] rounded-2xl p-8">
          {/* Gold shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-400/10 via-transparent to-yellow-600/10 rounded-2xl" />
          <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
          
          {/* Best choice badge */}
          <div className="absolute -top-0 right-6 bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold px-4 py-1.5 rounded-b-lg shadow-lg">
            BÄSTA VALET
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                  <Crown className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
                  Premium
                </h3>
              </div>
              {currentPlan === "premium" && (
                <span className="text-xs font-medium bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full border border-amber-500/30">
                  Din plan
                </span>
              )}
            </div>

            <div className="mb-6">
              <span className="text-4xl font-bold bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
                249
              </span>
              <span className="text-amber-400/70 ml-1">kr/månad</span>
              <p className="text-xs text-amber-500/50 mt-1">Inkl. 25% moms</p>
            </div>

            <ul className="space-y-3 mb-8">
              {SUBSCRIPTION_PLANS.premium.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span className="text-amber-100/80 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            {showSelectButton && (
              <button
                onClick={() => onSelectPlan?.("premium")}
                disabled={currentPlan === "premium"}
                className={cn(
                  "w-full py-3 px-6 rounded-full font-medium transition-all",
                  currentPlan === "premium"
                    ? "bg-amber-500/20 text-amber-400/50 cursor-not-allowed border border-amber-500/30"
                    : selectedPlan === "premium"
                    ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-lg shadow-amber-500/30"
                    : "bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:shadow-lg hover:shadow-amber-500/40"
                )}
              >
                {currentPlan === "premium"
                  ? "Aktiv"
                  : selectedPlan === "premium"
                  ? "Vald"
                  : "Välj Premium"}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SubscriptionPlanCards;
