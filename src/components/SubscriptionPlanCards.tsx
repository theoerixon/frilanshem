import { Check, Crown, Zap, Gem, Sparkles } from "lucide-react";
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
    <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">

      {/* ── Standard Plan ── Silver/Platinum tone ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className={cn(
          "relative rounded-2xl p-[1px]",
          selectedPlan === "bas" ? "ring-2 ring-white/60" : ""
        )}
      >
        {/* Subtle silver shimmer border */}
        <div
          className="absolute inset-0 rounded-2xl animate-shimmer-white opacity-60"
          style={{
            background: "linear-gradient(90deg, rgba(161,161,166,0.05) 0%, rgba(161,161,166,0.12) 25%, rgba(200,200,210,0.22) 50%, rgba(161,161,166,0.12) 75%, rgba(161,161,166,0.05) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
        <div className="relative h-full metal-silver rounded-2xl p-7 overflow-hidden">
          {/* Ambient glow */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/[0.04] rounded-full blur-3xl" />
          <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-white/[0.03] rounded-full blur-3xl" />
          {/* Top light line */}
          <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          {/* Bottom reflection */}
          <div className="absolute bottom-0 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#3A3A3E] to-[#2A2A2E] border border-white/[0.08] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
                  <Zap className="w-5 h-5 text-[#C8C8CC]" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[#E8E8ED] tracking-tight">Standard</h3>
                  <p className="text-xs text-[#7A7A80] mt-0.5">Kom igång</p>
                </div>
              </div>
              {currentPlan === "bas" && (
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-white/[0.06] text-[#A1A1A6] px-3 py-1 rounded-full border border-white/[0.08]">Din plan</span>
              )}
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-bold text-[#E8E8ED] tracking-tight">99</span>
                <span className="text-sm text-[#7A7A80] font-medium">kr/månad</span>
              </div>
              <p className="text-[11px] text-[#5A5A60] mt-1.5 tracking-wide uppercase">Inkl. 25% moms</p>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent mb-5" />

            <ul className="space-y-3 mb-7">
              {SUBSCRIPTION_PLANS.bas.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-2.5 h-2.5 text-[#A1A1A6]" />
                  </div>
                  <span className="text-[#8A8A90] text-sm leading-relaxed">{feature}</span>
                </li>
              ))}
            </ul>
            {showSelectButton && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectPlan?.("bas")}
                disabled={currentPlan === "bas"}
                className={cn(
                  "w-full py-3.5 px-6 rounded-full font-medium transition-all text-sm",
                  currentPlan === "bas"
                    ? "bg-white/[0.04] text-[#5A5A60] cursor-not-allowed border border-white/[0.06]"
                    : selectedPlan === "bas"
                    ? "bg-white text-black shadow-[0_4px_20px_rgba(255,255,255,0.12)]"
                    : "bg-white/[0.06] text-[#E8E8ED] border border-white/[0.08] hover:bg-white/[0.1] hover:border-white/[0.15]"
                )}
              >
                {currentPlan === "bas" ? "Aktiv" : selectedPlan === "bas" ? "Vald" : "Välj Standard"}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Pro Plan ── Deep Black Premium ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className={cn(
          "relative rounded-2xl p-[1px]",
          selectedPlan === "pro" ? "ring-2 ring-white" : ""
        )}
      >
        {/* White shimmer border */}
        <div
          className="absolute inset-0 rounded-2xl animate-shimmer-white"
          style={{
            background: "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.12) 80%, rgba(255,255,255,0.04) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
        <div className="relative h-full metal-dark rounded-2xl p-7 overflow-hidden">
          {/* Ambient glows */}
          <div className="absolute -top-24 -right-24 w-52 h-52 bg-white/[0.03] rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-white/[0.02] rounded-full blur-3xl" />
          {/* Top light line */}
          <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          {/* Bottom reflection */}
          <div className="absolute bottom-0 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />
          
          {/* Badge */}
          <div className="absolute -top-0 right-5 z-20">
            <div className="bg-white text-black text-[10px] font-bold px-4 py-1.5 rounded-b-lg tracking-[0.15em] flex items-center gap-1.5 shadow-[0_4px_12px_rgba(255,255,255,0.1)]">
              <Sparkles className="w-3 h-3" />
              POPULÄRAST
            </div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.05)]">
                  <Gem className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white tracking-tight">Pro</h3>
                  <p className="text-xs text-white/30 mt-0.5">Mer kapacitet</p>
                </div>
              </div>
              {currentPlan === "pro" && (
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-white/[0.08] text-white/70 px-3 py-1 rounded-full border border-white/[0.1]">Din plan</span>
              )}
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-bold text-white tracking-tight">149</span>
                <span className="text-sm text-white/30 font-medium">kr/månad</span>
              </div>
              <p className="text-[11px] text-white/20 mt-1.5 tracking-wide uppercase">Inkl. 25% moms</p>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent mb-5" />

            <ul className="space-y-3 mb-7">
              {SUBSCRIPTION_PLANS.pro.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-white/[0.08] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-2.5 h-2.5 text-white/80" />
                  </div>
                  <span className="text-white/45 text-sm leading-relaxed">{feature}</span>
                </li>
              ))}
            </ul>
            {showSelectButton && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectPlan?.("pro")}
                disabled={currentPlan === "pro"}
                className={cn(
                  "w-full py-3.5 px-6 rounded-full font-medium transition-all text-sm",
                  currentPlan === "pro"
                    ? "bg-white/[0.04] text-white/20 cursor-not-allowed border border-white/[0.06]"
                    : "bg-white text-black hover:shadow-[0_4px_24px_rgba(255,255,255,0.18)] hover:bg-white/95"
                )}
              >
                {currentPlan === "pro" ? "Aktiv" : selectedPlan === "pro" ? "Vald" : "Välj Pro"}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Premium Plan ── Golden Exclusive ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={cn(
          "relative rounded-2xl p-[1px]",
          selectedPlan === "premium" ? "ring-2 ring-[#C9A84C]/60" : ""
        )}
      >
        {/* Golden shimmer border */}
        <div
          className="absolute inset-0 rounded-2xl animate-shimmer-gold"
          style={{
            background: "linear-gradient(90deg, rgba(201,168,76,0.08) 0%, rgba(201,168,76,0.25) 20%, rgba(232,212,139,0.45) 50%, rgba(201,168,76,0.25) 80%, rgba(201,168,76,0.08) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
        <div className="relative h-full metal-gold rounded-2xl p-7 overflow-hidden">
          {/* Golden ambient glows */}
          <div className="absolute -top-24 -right-24 w-52 h-52 bg-[#C9A84C]/[0.06] rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-[#C9A84C]/[0.04] rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#C9A84C]/[0.025] rounded-full blur-3xl" />
          {/* Top light line */}
          <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-[#C9A84C]/50 to-transparent" />
          {/* Bottom reflection */}
          <div className="absolute bottom-0 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-[#C9A84C]/15 to-transparent" />

          {/* Badge */}
          <div className="absolute -top-0 right-5 z-20">
            <div className="bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black text-[10px] font-bold px-4 py-1.5 rounded-b-lg tracking-[0.15em] flex items-center gap-1.5 shadow-[0_4px_12px_rgba(201,168,76,0.2)]">
              <Crown className="w-3 h-3" />
              BÄSTA VALET
            </div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#C9A84C]/[0.08] border border-[#C9A84C]/[0.15] flex items-center justify-center shadow-[0_2px_8px_rgba(201,168,76,0.15),inset_0_1px_0_rgba(232,212,139,0.1)]">
                  <Crown className="w-5 h-5 text-[#C9A84C]" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent tracking-tight">Premium</h3>
                  <p className="text-xs text-[#C9A84C]/30 mt-0.5">Obegränsat</p>
                </div>
              </div>
              {currentPlan === "premium" && (
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-[#C9A84C]/[0.08] text-[#C9A84C]/70 px-3 py-1 rounded-full border border-[#C9A84C]/[0.15]">Din plan</span>
              )}
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-bold bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] bg-clip-text text-transparent tracking-tight">249</span>
                <span className="text-sm text-[#C9A84C]/40 font-medium">kr/månad</span>
              </div>
              <p className="text-[11px] text-[#C9A84C]/20 mt-1.5 tracking-wide uppercase">Inkl. 25% moms</p>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-[#C9A84C]/[0.12] to-transparent mb-5" />

            <ul className="space-y-3 mb-7">
              {SUBSCRIPTION_PLANS.premium.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-[#C9A84C]/[0.08] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-2.5 h-2.5 text-[#C9A84C]/70" />
                  </div>
                  <span className="text-[#C9A84C]/45 text-sm leading-relaxed">{feature}</span>
                </li>
              ))}
            </ul>
            {showSelectButton && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectPlan?.("premium")}
                disabled={currentPlan === "premium"}
                className={cn(
                  "w-full py-3.5 px-6 rounded-full font-medium transition-all text-sm",
                  currentPlan === "premium"
                    ? "bg-[#C9A84C]/[0.06] text-[#C9A84C]/25 cursor-not-allowed border border-[#C9A84C]/[0.1]"
                    : "bg-gradient-to-r from-[#C9A84C] to-[#E8D48B] text-black hover:shadow-[0_4px_24px_rgba(201,168,76,0.28)]"
                )}
              >
                {currentPlan === "premium" ? "Aktiv" : selectedPlan === "premium" ? "Vald" : "Välj Premium"}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SubscriptionPlanCards;
