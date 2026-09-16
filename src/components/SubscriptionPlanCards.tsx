import { Check, Crown, Rocket, Gem, Sparkles } from "lucide-react";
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
          className="absolute inset-0 rounded-2xl animate-shimmer-white opacity-70"
          style={{
            background: "linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.2) 25%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.2) 75%, rgba(255,255,255,0.08) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
        <div className="relative h-full metal-silver rounded-2xl p-7 overflow-hidden">
          {/* Ambient glow */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/[0.06] rounded-full blur-3xl" />
          <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-white/[0.04] rounded-full blur-3xl" />
          {/* Top light line */}
          <div className="absolute top-0 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          {/* Bottom reflection */}
          <div className="absolute bottom-0 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-black/[0.08] border border-black/[0.06] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
                  <Rocket className="w-5 h-5 text-[#333]" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[#1A1A1A] tracking-tight">Standard</h3>
                  <p className="text-xs text-[#555] mt-0.5">Kom igång</p>
                </div>
              </div>
              {currentPlan === "bas" && (
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-black/[0.06] text-[#444] px-3 py-1 rounded-full border border-black/[0.08]">Din plan</span>
              )}
            </div>

            <div className="mb-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-bold text-[#1A1A1A] tracking-tight">99</span>
                    <span className="text-sm text-[#555] font-medium">kr/månad</span>
                  </div>
                  <p className="text-[11px] text-[#666] mt-1.5 tracking-wide uppercase">Inkl. 25% moms</p>
                </div>
                <div className="text-right">
                  <span className="text-5xl font-bold text-[#1A1A1A] tracking-tight">3</span>
                  <p className="text-[11px] text-[#666] mt-1.5 tracking-wide uppercase">uppdrag/månad</p>
                </div>
              </div>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-black/[0.08] to-transparent mb-5" />

            <ul className="space-y-3 mb-7">
              {SUBSCRIPTION_PLANS.bas.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-black/[0.08] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-[#444]" />
                  </div>
                  <span className="text-[#333] text-sm font-medium leading-relaxed">{feature}</span>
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
                    ? "bg-black/[0.06] text-[#888] cursor-not-allowed border border-black/[0.08]"
                    : selectedPlan === "bas"
                    ? "bg-[#1A1A1A] text-white shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                    : "bg-black/[0.08] text-[#1A1A1A] border border-black/[0.1] hover:bg-black/[0.14] hover:border-black/[0.2]"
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
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-bold text-white tracking-tight">149</span>
                    <span className="text-sm text-white/30 font-medium">kr/månad</span>
                  </div>
                  <p className="text-[11px] text-white/20 mt-1.5 tracking-wide uppercase">Inkl. 25% moms</p>
                </div>
                <div className="text-right">
                  <span className="text-5xl font-bold text-white tracking-tight">5</span>
                  <p className="text-[11px] text-white/20 mt-1.5 tracking-wide uppercase">uppdrag/månad</p>
                </div>
              </div>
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
            <div className="bg-gradient-to-r from-[#F5E6B0] to-[#E8D48B] text-[#2A2010] text-[10px] font-bold px-4 py-1.5 rounded-b-lg tracking-[0.15em] flex items-center gap-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
              <Crown className="w-3 h-3" />
              BÄSTA VALET
            </div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-black/[0.08] border border-black/[0.06] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
                  <Crown className="w-5 h-5 text-[#3D2E0A]" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[#1A1A1A] tracking-tight">Premium</h3>
                  <p className="text-xs text-[#4A3B12] mt-0.5">Obegränsat</p>
                </div>
              </div>
              {currentPlan === "premium" && (
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-black/[0.06] text-[#4A3B12] px-3 py-1 rounded-full border border-black/[0.08]">Din plan</span>
              )}
            </div>

            <div className="mb-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-bold text-[#1A1A1A] tracking-tight">249</span>
                    <span className="text-sm text-[#4A3B12] font-medium">kr/månad</span>
                  </div>
                  <p className="text-[11px] text-[#5A4A1A] mt-1.5 tracking-wide uppercase">Inkl. 25% moms</p>
                </div>
                <div className="text-right">
                  <span className="text-5xl font-bold text-[#1A1A1A] tracking-tight">∞</span>
                  <p className="text-[11px] text-[#5A4A1A] mt-1.5 tracking-wide uppercase">uppdrag/månad</p>
                </div>
              </div>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-black/[0.1] to-transparent mb-5" />

            <ul className="space-y-3 mb-7">
              {SUBSCRIPTION_PLANS.premium.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-black/[0.08] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-[#3D2E0A]" />
                  </div>
                  <span className="text-[#2A2010] text-sm font-medium leading-relaxed">{feature}</span>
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
                    ? "bg-black/[0.06] text-[#888] cursor-not-allowed border border-black/[0.08]"
                    : "bg-[#1A1A1A] text-[#E8D48B] hover:shadow-[0_4px_24px_rgba(0,0,0,0.3)]"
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
