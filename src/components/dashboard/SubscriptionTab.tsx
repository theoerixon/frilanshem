import { useState } from "react";
import { CreditCard, Crown, Zap, Gem, ExternalLink, Loader2, AlertCircle, Check } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { SUBSCRIPTION_PLANS, type SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const planStyles: Record<SubscriptionPlanId, {
  icon: typeof Zap;
  gradient: string;
  borderGradient: string;
  accentText: string;
  accentBg: string;
  badgeClass: string;
  checkColor: string;
  dotColor: string;
}> = {
  bas: {
    icon: Zap,
    gradient: "from-zinc-400 to-zinc-600",
    borderGradient: "bg-gradient-to-br from-zinc-400 via-zinc-300 to-zinc-400",
    accentText: "",
    accentBg: "",
    badgeClass: "bg-zinc-700 text-zinc-300",
    checkColor: "text-primary",
    dotColor: "bg-zinc-400",
  },
  pro: {
    icon: Gem,
    gradient: "from-sky-400 to-cyan-500",
    borderGradient: "bg-gradient-to-br from-sky-500 via-cyan-400 to-sky-500 shadow-lg shadow-sky-500/20",
    accentText: "text-sky-400",
    accentBg: "bg-sky-500/20 text-sky-400 border border-sky-500/30",
    badgeClass: "bg-sky-500/20 text-sky-400 border border-sky-500/30",
    checkColor: "text-sky-400",
    dotColor: "bg-sky-400",
  },
  premium: {
    icon: Crown,
    gradient: "from-amber-400 to-yellow-500",
    borderGradient: "bg-gradient-to-br from-amber-500 via-yellow-400 to-amber-500 shadow-lg shadow-amber-500/20",
    accentText: "text-amber-400",
    accentBg: "bg-amber-500/20 text-amber-400 border border-amber-500/30",
    badgeClass: "bg-amber-500/20 text-amber-400 border border-amber-500/30",
    checkColor: "text-amber-400",
    dotColor: "bg-amber-400",
  },
};

const SubscriptionTab = () => {
  const {
    subscribed,
    plan,
    subscriptionEnd,
    monthlyUsage,
    monthlyLimit,
    isTrialing,
    loading,
    openPortal,
    refresh,
  } = useSubscription();
  const { user } = useAuth();
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleManageSubscription = async () => {
    setIsOpeningPortal(true);
    try {
      await openPortal();
    } catch (error) {
      toast.error("Kunde inte öppna abonnemangsportalen. Försök igen.");
    } finally {
      setIsOpeningPortal(false);
    }
  };

  const handleSelectPlan = async (planId: SubscriptionPlanId) => {
    if (!user?.email) {
      toast.error("Du måste vara inloggad för att välja abonnemang.");
      return;
    }
    setLoadingPlan(planId);
    try {
      const { data, error } = await supabase.functions.invoke("create-subscription", {
        body: { plan: planId, freelancerEmail: user.email },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err) {
      console.error("Error creating subscription:", err);
      toast.error("Kunde inte starta betalningen. Försök igen.");
    } finally {
      setLoadingPlan(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const currentPlan = plan ? SUBSCRIPTION_PLANS[plan] : null;
  const formattedEndDate = subscriptionEnd
    ? new Date(subscriptionEnd).toLocaleDateString("sv-SE", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const planOrder: SubscriptionPlanId[] = ["bas", "pro", "premium"];

  // No subscription — show plan selection cards
  if (!subscribed) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-2">
          <h3 className="text-xl font-bold mb-1">Välj ditt abonnemang</h3>
          <p className="text-sm text-muted-foreground">
            Välj den plan som passar dig bäst för att börja ta emot uppdrag.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {planOrder.map((id) => {
            const p = SUBSCRIPTION_PLANS[id];
            const style = planStyles[id];
            const Icon = style.icon;
            const isPro = id === "pro";
            const isPremium = id === "premium";

            return (
              <div
                key={id}
                className={cn(
                  "relative rounded-2xl p-[1px] transition-all",
                  style.borderGradient
                )}
              >
                {isPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-sky-500 to-cyan-400 text-black text-[11px] font-bold px-3 py-0.5 rounded-full z-10">
                    POPULÄRAST
                  </div>
                )}
                {isPremium && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-[11px] font-bold px-3 py-0.5 rounded-full z-10">
                    BÄSTA VALET
                  </div>
                )}
                <div className="bg-card rounded-2xl p-5 h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br shadow-md",
                        style.gradient,
                        isPremium && "shadow-amber-500/30",
                        isPro && "shadow-sky-500/30"
                      )}
                    >
                      <Icon className="w-5 h-5 text-black" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{p.name}</h4>
                      <p className="text-sm text-muted-foreground">{p.price} kr/mån</p>
                    </div>
                  </div>

                  <ul className="space-y-2 flex-1 mb-5">
                    {p.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className={cn("w-4 h-4 mt-0.5 flex-shrink-0", style.checkColor)} />
                        <span className="text-muted-foreground">{f}</span>
                      </li>
                    ))}
                  </ul>

                  {p.trialDays > 0 && (
                    <p className="text-xs text-green-600 dark:text-green-400 font-medium mb-2 text-center">
                      🎉 {p.trialDays} dagars gratis provperiod
                    </p>
                  )}

                  <Button
                    onClick={() => handleSelectPlan(id)}
                    disabled={!!loadingPlan}
                    className={cn(
                      "w-full h-11 rounded-xl font-semibold",
                      isPremium && "bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:shadow-lg hover:shadow-amber-500/30",
                      isPro && "bg-gradient-to-r from-sky-500 to-cyan-400 text-black hover:shadow-lg hover:shadow-sky-500/30"
                    )}
                  >
                    {loadingPlan === id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      p.trialDays > 0 ? `Prova gratis i ${p.trialDays} dagar` : `Välj ${p.name}`
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Has subscription — show current plan details
  const style = plan ? planStyles[plan] : planStyles.bas;
  const Icon = style.icon;

  return (
    <div className="space-y-6">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl p-[1px]",
          style.borderGradient
        )}
      >
        <div className="relative bg-card rounded-2xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-br shadow-lg",
                  style.gradient
                )}
              >
                <Icon className="w-7 h-7 text-black" />
              </div>
              <div>
                <h3 className="text-xl font-bold">
                  {currentPlan?.name || "Inget abonnemang"}
                </h3>
                {subscribed && (
                  <p className="text-sm text-muted-foreground">
                    {currentPlan?.price} kr/månad
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className={cn("text-xs font-medium px-3 py-1.5 rounded-full", style.badgeClass)}>
                {isTrialing ? "Provperiod" : "Aktiv"}
              </span>
              {isTrialing && subscriptionEnd && (() => {
                const daysLeft = Math.max(0, Math.ceil((new Date(subscriptionEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                return (
                  <span className="text-xs text-green-500 font-medium">
                    {daysLeft} {daysLeft === 1 ? "dag" : "dagar"} kvar
                  </span>
                );
              })()}
            </div>
          </div>

          {/* Subscription details */}
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-sm text-muted-foreground mb-1">
                {isTrialing ? "Provperiod slutar" : "Nästa betalning"}
              </p>
              <p className="font-medium">{formattedEndDate}</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-sm text-muted-foreground mb-1">Uppdrag denna månad</p>
              <p className="font-medium">
                {monthlyUsage} {monthlyLimit > 0 ? `/ ${monthlyLimit}` : "(obegränsat)"}
              </p>
            </div>
          </div>

          {/* Usage warning */}
          {plan === "bas" && monthlyUsage >= 3 && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-500">Månadsgräns nådd</p>
                <p className="text-sm text-amber-500/70 mt-1">
                  Du har nått maxgränsen på 3 uppdrag denna månad. Uppgradera till Pro eller Premium för fler uppdrag.
                </p>
              </div>
            </div>
          )}

          {plan === "pro" && monthlyUsage >= 5 && (
            <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-sky-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-sky-500">Månadsgräns nådd</p>
                <p className="text-sm text-sky-500/70 mt-1">
                  Du har nått maxgränsen på 5 uppdrag denna månad. Uppgradera till Premium för obegränsat antal uppdrag.
                </p>
              </div>
            </div>
          )}

          {/* Features list */}
          <div className="space-y-2 mb-6">
            <p className="text-sm font-medium text-muted-foreground">Inkluderat:</p>
            <ul className="grid sm:grid-cols-2 gap-2">
              {currentPlan?.features.map((feature, index) => (
                <li key={index} className="text-sm flex items-center gap-2">
                  <span className={cn("w-1.5 h-1.5 rounded-full", style.dotColor)} />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleManageSubscription}
              disabled={isOpeningPortal}
              variant="outline"
              className="gap-2"
            >
              {isOpeningPortal ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CreditCard className="w-4 h-4" />
              )}
              Hantera abonnemang
              <ExternalLink className="w-3 h-3" />
            </Button>

            {plan !== "premium" && (
              <Button
                onClick={handleManageSubscription}
                disabled={isOpeningPortal}
                className="gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:shadow-lg hover:shadow-amber-500/30"
              >
                <Crown className="w-4 h-4" />
                Uppgradera till Premium
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Plan comparison info */}
      {plan !== "premium" && (
        <div className="bg-gradient-to-br from-amber-500/5 to-yellow-500/5 border border-amber-500/20 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Crown className="w-6 h-6 text-amber-400" />
            <h4 className="font-semibold text-amber-100">Fördelar med Premium</h4>
          </div>
          <ul className="space-y-2 text-sm text-amber-100/70">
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
