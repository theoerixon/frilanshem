import { useState } from "react";
import { CreditCard, Crown, Rocket, Gem, ExternalLink, Loader2, AlertCircle, Check } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { SUBSCRIPTION_PLANS, type SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const planStyles: Record<SubscriptionPlanId, {
  icon: typeof Rocket;
  checkColor: string;
  dotColor: string;
}> = {
  bas: { icon: Rocket, checkColor: "text-[#A1A1A6]", dotColor: "bg-[#A1A1A6]" },
  pro: { icon: Gem, checkColor: "text-[#F5F5F7]", dotColor: "bg-[#F5F5F7]" },
  premium: { icon: Crown, checkColor: "text-[#F5F5F7]", dotColor: "bg-[#F5F5F7]" },
};

const SubscriptionTab = () => {
  const { subscribed, plan, subscriptionEnd, monthlyUsage, monthlyLimit, isTrialing, loading, openPortal, refresh } = useSubscription();
  const { user } = useAuth();
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleManageSubscription = async () => {
    setIsOpeningPortal(true);
    try { await openPortal(); } catch { toast.error("Kunde inte öppna abonnemangsportalen. Försök igen."); } finally { setIsOpeningPortal(false); }
  };

  const handleSelectPlan = async (planId: SubscriptionPlanId) => {
    if (!user?.email) { toast.error("Du måste vara inloggad för att välja abonnemang."); return; }
    setLoadingPlan(planId);
    try {
      const { data, error } = await supabase.functions.invoke("create-subscription", { body: { plan: planId, freelancerEmail: user.email } });
      if (error) throw error;
      if (data?.url) window.open(data.url, "_blank");
    } catch { toast.error("Kunde inte starta betalningen. Försök igen."); } finally { setLoadingPlan(null); }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#A1A1A6]" /></div>;
  }

  const currentPlan = plan ? SUBSCRIPTION_PLANS[plan] : null;
  const formattedEndDate = subscriptionEnd ? new Date(subscriptionEnd).toLocaleDateString("sv-SE", { year: "numeric", month: "long", day: "numeric" }) : null;
  const planOrder: SubscriptionPlanId[] = ["bas", "pro", "premium"];

  if (!subscribed) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-2">
          <h3 className="text-xl font-semibold mb-1 text-[#F5F5F7]">Välj ditt abonnemang</h3>
          <p className="text-sm text-[#A1A1A6]">Välj den plan som passar dig bäst för att börja ta emot uppdrag.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {planOrder.map((id) => {
            const p = SUBSCRIPTION_PLANS[id];
            const style = planStyles[id];
            const Icon = style.icon;
            const isPro = id === "pro";
            const isPremium = id === "premium";
            return (
              <div key={id} className={cn("relative rounded-2xl border transition-all", isPro || isPremium ? "border-white/20" : "border-[#2A2A2E]")}>
                {isPro && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-black text-[11px] font-bold px-3 py-0.5 rounded-full z-10">POPULÄRAST</div>}
                {isPremium && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-black text-[11px] font-bold px-3 py-0.5 rounded-full z-10">BÄSTA VALET</div>}
                <div className={cn("p-5 h-full flex flex-col rounded-2xl", id === "bas" ? "metal-silver" : id === "pro" ? "metal-dark" : "metal-gold")}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#A1A1A6]" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg text-[#F5F5F7]">{p.name}</h4>
                      <p className="text-sm text-[#A1A1A6]">{p.price} kr/mån</p>
                    </div>
                  </div>
                  <ul className="space-y-2 flex-1 mb-5">
                    {p.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className={cn("w-4 h-4 mt-0.5 flex-shrink-0", style.checkColor)} />
                        <span className="text-[#A1A1A6]">{f}</span>
                      </li>
                    ))}
                  </ul>
                  {p.trialDays > 0 && <p className="text-xs text-[#A1A1A6] font-medium mb-2 text-center">🎉 {p.trialDays} dagars gratis provperiod</p>}
                  <Button onClick={() => handleSelectPlan(id)} disabled={!!loadingPlan}
                    className={cn("w-full h-11 rounded-xl font-semibold", isPro || isPremium ? "bg-white text-black hover:bg-white/90" : "bg-[#2A2A2E] text-[#F5F5F7] hover:bg-[#3A3A3E]")}>
                    {loadingPlan === id ? <Loader2 className="w-4 h-4 animate-spin" /> : p.trialDays > 0 ? `Prova gratis i ${p.trialDays} dagar` : `Välj ${p.name}`}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const style = plan ? planStyles[plan] : planStyles.bas;
  const Icon = style.icon;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-[#2A2A2E]">
        <div className="relative bg-[#1C1C1E] rounded-2xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center">
                <Icon className="w-7 h-7 text-[#F5F5F7]" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#F5F5F7]">{currentPlan?.name || "Inget abonnemang"}</h3>
                {subscribed && <p className="text-sm text-[#A1A1A6]">{currentPlan?.price} kr/månad</p>}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-white/10 text-[#F5F5F7] border border-[#2A2A2E]">
                {isTrialing ? "Provperiod" : "Aktiv"}
              </span>
              {isTrialing && subscriptionEnd && (() => {
                const daysLeft = Math.max(0, Math.ceil((new Date(subscriptionEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                return <span className="text-xs text-[#A1A1A6] font-medium">{daysLeft} {daysLeft === 1 ? "dag" : "dagar"} kvar</span>;
              })()}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-[#2A2A2E]/50 rounded-xl p-4">
              <p className="text-sm text-[#A1A1A6] mb-1">{isTrialing ? "Provperiod slutar" : "Nästa betalning"}</p>
              <p className="font-medium text-[#F5F5F7]">{formattedEndDate}</p>
            </div>
            <div className="bg-[#2A2A2E]/50 rounded-xl p-4">
              <p className="text-sm text-[#A1A1A6] mb-1">Uppdrag denna månad</p>
              <p className="font-medium text-[#F5F5F7]">{monthlyUsage} {monthlyLimit > 0 ? `/ ${monthlyLimit}` : "(obegränsat)"}</p>
            </div>
          </div>

          {plan === "bas" && monthlyUsage >= 3 && (
            <div className="bg-white/5 border border-[#2A2A2E] rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#A1A1A6] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#F5F5F7]">Månadsgräns nådd</p>
                <p className="text-sm text-[#A1A1A6] mt-1">Uppgradera till Pro eller Premium för fler uppdrag.</p>
              </div>
            </div>
          )}

          {plan === "pro" && monthlyUsage >= 5 && (
            <div className="bg-white/5 border border-[#2A2A2E] rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#A1A1A6] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#F5F5F7]">Månadsgräns nådd</p>
                <p className="text-sm text-[#A1A1A6] mt-1">Uppgradera till Premium för obegränsat antal uppdrag.</p>
              </div>
            </div>
          )}

          <div className="space-y-2 mb-6">
            <p className="text-sm font-medium text-[#A1A1A6]">Inkluderat:</p>
            <ul className="grid sm:grid-cols-2 gap-2">
              {currentPlan?.features.map((feature, index) => (
                <li key={index} className="text-sm flex items-center gap-2 text-[#A1A1A6]">
                  <span className={cn("w-1.5 h-1.5 rounded-full", style.dotColor)} />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleManageSubscription} disabled={isOpeningPortal} variant="outline" className="gap-2 border-[#2A2A2E] text-[#F5F5F7] hover:bg-[#2A2A2E]">
              {isOpeningPortal ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
              Hantera abonnemang
              <ExternalLink className="w-3 h-3" />
            </Button>
            {plan !== "premium" && (
              <Button onClick={() => handleSelectPlan("premium")} disabled={!!loadingPlan} className="gap-2 bg-white text-black hover:bg-white/90">
                {loadingPlan === "premium" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crown className="w-4 h-4" />}
                Uppgradera till Premium
              </Button>
            )}
          </div>
        </div>
      </div>

      {plan !== "premium" && (
        <div className="bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Crown className="w-6 h-6 text-[#F5F5F7]" />
            <h4 className="font-semibold text-[#F5F5F7]">Fördelar med Premium</h4>
          </div>
          <ul className="space-y-2 text-sm text-[#A1A1A6]">
            <li>✓ Obegränsat antal uppdrag varje månad</li>
            <li>✓ Dedikerad kontaktperson</li>
            <li>✓ Prioriterad support</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default SubscriptionTab;
