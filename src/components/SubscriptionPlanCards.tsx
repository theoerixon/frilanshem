import { Check, Crown, Zap, Gem } from "lucide-react";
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
    <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
      {/* Standard Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={cn(
          "relative overflow-hidden rounded-2xl p-[1px]",
          selectedPlan === "bas" ? "ring-2 ring-white" : ""
        )}
        style={{
          background: "linear-gradient(135deg, #52525b 0%, #a1a1aa 50%, #52525b 100%)",
        }}
      >
        <div className="relative h-full bg-[#18181b] rounded-2xl p-7">
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-400/5 via-transparent to-zinc-600/5 rounded-2xl" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-400 to-zinc-600 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-zinc-200">Standard</h3>
              </div>
              {currentPlan === "bas" && (
                <span className="text-xs font-medium bg-zinc-700 text-zinc-300 px-3 py-1 rounded-full">
                  Din plan
                </span>
              )}
            </div>

            <div className="mb-5">
              <span className="text-4xl font-bold text-white">99</span>
              <span className="text-zinc-400 ml-1">kr/månad</span>
              <p className="text-xs text-zinc-500 mt-1">Inkl. 25% moms</p>
            </div>

            <ul className="space-y-2.5 mb-7">
              {SUBSCRIPTION_PLANS.bas.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-zinc-400 flex-shrink-0 mt-0.5" />
                  <span className="text-zinc-300 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            {showSelectButton && (
              <button
                onClick={() => onSelectPlan?.("bas")}
                disabled={currentPlan === "bas"}
                className={cn(
                  "w-full py-3 px-6 rounded-full font-medium transition-all text-sm",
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

      {/* Pro Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={cn(
          "relative overflow-hidden rounded-2xl p-[1px]",
          selectedPlan === "pro" ? "ring-2 ring-sky-400" : ""
        )}
        style={{
          background: "linear-gradient(135deg, #0c4a6e 0%, #38bdf8 30%, #7dd3fc 50%, #38bdf8 70%, #0c4a6e 100%)",
        }}
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-sky-500/40 via-cyan-400/40 to-sky-500/40 blur-lg opacity-60" />

        <div className="relative h-full bg-[#18181b] rounded-2xl p-7">
          <div className="absolute inset-0 bg-gradient-to-br from-sky-400/8 via-transparent to-cyan-600/8 rounded-2xl" />
          <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" />

          {/* Popular badge */}
          <div className="absolute -top-0 right-5 bg-gradient-to-r from-sky-500 to-cyan-400 text-black text-xs font-bold px-4 py-1.5 rounded-b-lg shadow-lg">
            POPULÄRAST
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-sky-500/30">
                  <Gem className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">
                  Pro
                </h3>
              </div>
              {currentPlan === "pro" && (
                <span className="text-xs font-medium bg-sky-500/20 text-sky-400 px-3 py-1 rounded-full border border-sky-500/30">
                  Din plan
                </span>
              )}
            </div>

            <div className="mb-5">
              <span className="text-4xl font-bold bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">
                149
              </span>
              <span className="text-sky-400/70 ml-1">kr/månad</span>
              <p className="text-xs text-sky-500/50 mt-1">Inkl. 25% moms</p>
            </div>

            <ul className="space-y-2.5 mb-7">
              {SUBSCRIPTION_PLANS.pro.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                  <span className="text-sky-100/80 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            {showSelectButton && (
              <button
                onClick={() => onSelectPlan?.("pro")}
                disabled={currentPlan === "pro"}
                className={cn(
                  "w-full py-3 px-6 rounded-full font-medium transition-all text-sm",
                  currentPlan === "pro"
                    ? "bg-sky-500/20 text-sky-400/50 cursor-not-allowed border border-sky-500/30"
                    : selectedPlan === "pro"
                    ? "bg-gradient-to-r from-sky-500 to-cyan-400 text-black shadow-lg shadow-sky-500/30"
                    : "bg-gradient-to-r from-sky-500 to-cyan-400 text-black hover:shadow-lg hover:shadow-sky-500/40"
                )}
              >
                {currentPlan === "pro"
                  ? "Aktiv"
                  : selectedPlan === "pro"
                  ? "Vald"
                  : "Välj Pro"}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Premium Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className={cn(
          "relative overflow-hidden rounded-2xl p-[1px]",
          selectedPlan === "premium" ? "ring-2 ring-amber-400" : ""
        )}
        style={{
          background: "linear-gradient(135deg, #b45309 0%, #fbbf24 30%, #f59e0b 50%, #fbbf24 70%, #b45309 100%)",
        }}
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/50 via-yellow-400/50 to-amber-500/50 blur-lg opacity-75" />

        <div className="relative h-full bg-[#18181b] rounded-2xl p-7">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-400/10 via-transparent to-yellow-600/10 rounded-2xl" />
          <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

          {/* Best choice badge */}
          <div className="absolute -top-0 right-5 bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold px-4 py-1.5 rounded-b-lg shadow-lg">
            BÄSTA VALET
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                  <Crown className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
                  Premium
                </h3>
              </div>
              {currentPlan === "premium" && (
                <span className="text-xs font-medium bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full border border-amber-500/30">
                  Din plan
                </span>
              )}
            </div>

            <div className="mb-5">
              <span className="text-4xl font-bold bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
                249
              </span>
              <span className="text-amber-400/70 ml-1">kr/månad</span>
              <p className="text-xs text-amber-500/50 mt-1">Inkl. 25% moms</p>
            </div>

            <ul className="space-y-2.5 mb-7">
              {SUBSCRIPTION_PLANS.premium.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span className="text-amber-100/80 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            {showSelectButton && (
              <button
                onClick={() => onSelectPlan?.("premium")}
                disabled={currentPlan === "premium"}
                className={cn(
                  "w-full py-3 px-6 rounded-full font-medium transition-all text-sm",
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
