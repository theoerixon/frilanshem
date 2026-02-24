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
          "relative overflow-hidden rounded-2xl border border-[#2A2A2E]",
          selectedPlan === "bas" ? "ring-2 ring-white" : ""
        )}
      >
        <div className="relative h-full bg-[#1C1C1E] rounded-2xl p-7">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-[#A1A1A6]" />
                </div>
                <h3 className="text-xl font-semibold text-[#F5F5F7]">Standard</h3>
              </div>
              {currentPlan === "bas" && (
                <span className="text-xs font-medium bg-[#2A2A2E] text-[#A1A1A6] px-3 py-1 rounded-full">Din plan</span>
              )}
            </div>
            <div className="mb-5">
              <span className="text-4xl font-bold text-[#F5F5F7]">99</span>
              <span className="text-[#A1A1A6] ml-1">kr/månad</span>
              <p className="text-xs text-[#A1A1A6]/60 mt-1">Inkl. 25% moms</p>
            </div>
            <ul className="space-y-2.5 mb-7">
              {SUBSCRIPTION_PLANS.bas.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#A1A1A6] flex-shrink-0 mt-0.5" />
                  <span className="text-[#A1A1A6] text-sm">{feature}</span>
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
                    ? "bg-[#2A2A2E] text-[#A1A1A6] cursor-not-allowed"
                    : selectedPlan === "bas"
                    ? "bg-white text-black"
                    : "bg-[#2A2A2E] text-[#F5F5F7] hover:bg-[#3A3A3E]"
                )}
              >
                {currentPlan === "bas" ? "Aktiv" : selectedPlan === "bas" ? "Vald" : "Välj Standard"}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Pro Plan — Black Premium with shimmer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={cn(
          "relative rounded-2xl p-[1px]",
          selectedPlan === "pro" ? "ring-2 ring-white" : ""
        )}
      >
        {/* Shimmer border */}
        <div
          className="absolute inset-0 rounded-2xl animate-shimmer-white"
          style={{
            background: "linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.15) 75%, rgba(255,255,255,0.05) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
        <div className="relative h-full bg-[#0A0A0A] rounded-2xl p-7 overflow-hidden">
          {/* Corner glow */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/[0.03] rounded-full blur-3xl" />
          <div className="absolute -top-0 right-5 bg-white text-black text-xs font-bold px-4 py-1.5 rounded-b-lg tracking-wider z-10">
            POPULÄRAST
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center">
                  <Gem className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white tracking-tight">Pro</h3>
              </div>
              {currentPlan === "pro" && (
                <span className="text-xs font-medium bg-white/10 text-white px-3 py-1 rounded-full border border-white/10">Din plan</span>
              )}
            </div>
            <div className="mb-5">
              <span className="text-4xl font-bold text-white">149</span>
              <span className="text-white/40 ml-1">kr/månad</span>
              <p className="text-xs text-white/30 mt-1">Inkl. 25% moms</p>
            </div>
            <ul className="space-y-2.5 mb-7">
              {SUBSCRIPTION_PLANS.pro.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-white/70 flex-shrink-0 mt-0.5" />
                  <span className="text-white/50 text-sm">{feature}</span>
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
                    ? "bg-white/5 text-white/30 cursor-not-allowed border border-white/10"
                    : "bg-white text-black hover:bg-white/90 hover:shadow-[0_4px_24px_rgba(255,255,255,0.15)]"
                )}
              >
                {currentPlan === "pro" ? "Aktiv" : selectedPlan === "pro" ? "Vald" : "Välj Pro"}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Premium Plan — Golden Exclusive with shimmer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className={cn(
          "relative rounded-2xl p-[1px]",
          selectedPlan === "premium" ? "ring-2 ring-[#C9A84C]/60" : ""
        )}
      >
        {/* Golden shimmer border */}
        <div
          className="absolute inset-0 rounded-2xl animate-shimmer-gold"
          style={{
            background: "linear-gradient(90deg, rgba(201,168,76,0.1) 0%, rgba(201,168,76,0.3) 25%, rgba(232,212,139,0.5) 50%, rgba(201,168,76,0.3) 75%, rgba(201,168,76,0.1) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
        <div className="relative h-full bg-gradient-to-b from-[#1A1708] to-[#0F0D06] rounded-2xl p-7 overflow-hidden">
          {/* Golden corner glow */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#C9A84C]/[0.06] rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#C9A84C]/[0.04] rounded-full blur-3xl" />
          <div className="absolute -top-0 right-5 bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black text-xs font-bold px-4 py-1.5 rounded-b-lg tracking-wider z-10">
            BÄSTA VALET
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-[#C9A84C]" />
                </div>
                <h3 className="text-xl font-semibold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent tracking-tight">Premium</h3>
              </div>
              {currentPlan === "premium" && (
                <span className="text-xs font-medium bg-[#C9A84C]/10 text-[#C9A84C] px-3 py-1 rounded-full border border-[#C9A84C]/20">Din plan</span>
              )}
            </div>
            <div className="mb-5">
              <span className="text-4xl font-bold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent">249</span>
              <span className="text-[#C9A84C]/50 ml-1">kr/månad</span>
              <p className="text-xs text-[#C9A84C]/30 mt-1">Inkl. 25% moms</p>
            </div>
            <ul className="space-y-2.5 mb-7">
              {SUBSCRIPTION_PLANS.premium.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C9A84C]/70 flex-shrink-0 mt-0.5" />
                  <span className="text-[#C9A84C]/50 text-sm">{feature}</span>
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
                    ? "bg-[#C9A84C]/10 text-[#C9A84C]/30 cursor-not-allowed border border-[#C9A84C]/20"
                    : "bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black hover:shadow-[0_4px_24px_rgba(201,168,76,0.25)]"
                )}
              >
                {currentPlan === "premium" ? "Aktiv" : selectedPlan === "premium" ? "Vald" : "Välj Premium"}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SubscriptionPlanCards;
