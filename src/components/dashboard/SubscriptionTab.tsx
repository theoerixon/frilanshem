import { useState } from "react";
import { Crown, Rocket, Gem, Loader2, AlertCircle, XCircle, RotateCcw } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { SUBSCRIPTION_PLANS, type SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import SubscriptionPlanCards from "@/components/SubscriptionPlanCards";
import CancelSubscriptionDialog from "@/components/dashboard/CancelSubscriptionDialog";
import InvoicesList from "@/components/dashboard/InvoicesList";
import EmbeddedSubscriptionCheckout from "@/components/subscription/EmbeddedSubscriptionCheckout";
import { hasEmbeddedCheckout } from "@/lib/stripeClient";
import { Receipt } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const planStyles: Record<SubscriptionPlanId, {
  icon: typeof Rocket;
  dotColor: string;
}> = {
  bas: { icon: Rocket, dotColor: "bg-[#A1A1A6]" },
  pro: { icon: Gem, dotColor: "bg-[#F5F5F7]" },
  premium: { icon: Crown, dotColor: "bg-[#F5F5F7]" },
};

const SubscriptionTab = () => {
  const { subscribed, plan, subscriptionEnd, monthlyUsage, monthlyLimit, isTrialing, trialEligible, cancelAtPeriodEnd, loading, cancelSubscription, reactivateSubscription, refresh } = useSubscription();
  const { user } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanId | null>(null);
  const [confirmPlan, setConfirmPlan] = useState<SubscriptionPlanId | null>(null);
  const [cardPlan, setCardPlan] = useState<SubscriptionPlanId | null>(null);

  const handleReactivate = async () => {
    setIsReactivating(true);
    try {
      await reactivateSubscription();
      toast.success("Ditt abonnemang har återaktiverats!");
    } catch {
      toast.error("Kunde inte återaktivera abonnemanget. Försök igen.");
    } finally {
      setIsReactivating(false);
    }
  };

  const handleCancel = async () => {
    await cancelSubscription();
    await refresh();
  };

  const handleSelectPlan = async (planId: SubscriptionPlanId) => {
    if (!user?.email) { toast.error("Du måste vara inloggad för att välja abonnemang."); return; }
    if (hasEmbeddedCheckout()) { setCheckoutPlan(planId); return; }
    setLoadingPlan(planId);
    try {
      const { data, error } = await supabase.functions.invoke("create-subscription", { body: { plan: planId, freelancerEmail: user.email } });
      if (error) throw error;
      if (data?.url) window.open(data.url, "_blank");
    } catch { toast.error("Kunde inte starta betalningen. Försök igen."); } finally { setLoadingPlan(null); }
  };

  const handleChangePlan = async (planId: SubscriptionPlanId) => {
    setConfirmPlan(null);
    setLoadingPlan(planId);
    try {
      const { data, error } = await supabase.functions.invoke("change-subscription-plan", { body: { plan: planId } });
      if (error || data?.error) throw error ?? new Error(data.error);
      if (data?.needsPaymentMethod) { setCardPlan(planId); return; }
      toast.success(`Du har nu ${SUBSCRIPTION_PLANS[planId].name}.`);
      await refresh();
    } catch { toast.error("Kunde inte byta plan. Försök igen."); } finally { setLoadingPlan(null); }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#A1A1A6]" /></div>;
  }

  const currentPlan = plan ? SUBSCRIPTION_PLANS[plan] : null;
  const formattedEndDate = subscriptionEnd ? new Date(subscriptionEnd).toLocaleDateString("sv-SE", { year: "numeric", month: "long", day: "numeric" }) : null;
  const daysLeft = subscriptionEnd
    ? Math.max(0, Math.ceil((new Date(subscriptionEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;
  const remainingText = monthlyLimit === -1
    ? "Obegränsat"
    : `${Math.max(0, monthlyLimit - monthlyUsage)} av ${monthlyLimit} kvar`;
  const planOrder: SubscriptionPlanId[] = ["bas", "pro", "premium"];

  if (cardPlan) {
    const target = cardPlan;
    return (
      <EmbeddedSubscriptionCheckout
        plan={target}
        onBack={() => setCardPlan(null)}
        onPlanChanged={async () => {
          setCardPlan(null);
          toast.success(`Du har nu ${SUBSCRIPTION_PLANS[target].name}.`);
          await refresh();
        }}
      />
    );
  }

  if (checkoutPlan) {
    return (
      <EmbeddedSubscriptionCheckout plan={checkoutPlan} onBack={() => setCheckoutPlan(null)} />
    );
  }

  if (!subscribed) {
    return (
      <div className="space-y-8">
        <div className="text-center mb-2 space-y-2">
          <h3 className="text-xl font-semibold text-foreground">{trialEligible ? "Välj ditt abonnemang" : "Starta ett abonnemang för att fortsätta"}</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">{trialEligible ? "Välj den plan som passar dig bäst för att börja ta emot uppdrag." : "Kontot är inte längre berättigat till en gratis provperiod. Välj en plan för att fortsätta ta uppdrag."}</p>
        </div>
        <SubscriptionPlanCards onSelectPlan={handleSelectPlan} trialEligible={trialEligible} />
      </div>
    );
  }

  const style = plan ? planStyles[plan] : planStyles.bas;
  const Icon = style.icon;

  const isPremiumTarget = confirmPlan === "premium";
  const confirmText = (() => {
    if (!confirmPlan) return "";
    const price = SUBSCRIPTION_PLANS[confirmPlan].price;
    if (isTrialing && isPremiumTarget) return `Premium har ingen provperiod. Din provperiod avslutas och ${price} kr dras direkt från ditt kort.`;
    if (isTrialing) return `Din provperiod fortsätter som vanligt till ${formattedEndDate}. Därefter ${price} kr/månad.`;
    if (plan && price > SUBSCRIPTION_PLANS[plan].price) return `Mellanskillnaden för resten av månaden dras direkt. Därefter ${price} kr/månad.`;
    return `Mellanskillnaden dras av på nästa betalning. Därefter ${price} kr/månad.`;
  })();

  const limitReached = !cancelAtPeriodEnd && monthlyLimit > 0 && monthlyUsage >= monthlyLimit;

  return (
    <div className="space-y-5">
      <div className="premium-card overflow-hidden">
        <div className="p-6 sm:p-7">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center flex-shrink-0">
              <Icon className="w-6 h-6 text-black" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs uppercase tracking-[0.14em] text-[#A1A1A6]">Din plan</p>
              <h3 className="text-2xl font-semibold text-white leading-tight">{currentPlan?.name}</h3>
            </div>
            <span className={cn(
              "text-xs font-semibold px-3 py-1.5 rounded-full",
              cancelAtPeriodEnd ? "bg-red-500/15 text-red-300" : "bg-white text-black"
            )}>
              {cancelAtPeriodEnd ? "Avslutas" : isTrialing ? "Provperiod" : "Aktiv"}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 rounded-2xl border border-white/10 divide-x divide-white/10">
            <div className="p-4">
              <p className="text-xs text-[#A1A1A6]">{cancelAtPeriodEnd ? "Gäller till" : isTrialing ? "Gratis i" : "Nästa betalning"}</p>
              <p className="text-lg font-semibold text-white mt-1">
                {isTrialing && !cancelAtPeriodEnd && daysLeft !== null ? `${daysLeft} ${daysLeft === 1 ? "dag" : "dagar"}` : formattedEndDate}
              </p>
              {isTrialing && !cancelAtPeriodEnd && <p className="text-xs text-[#A1A1A6] mt-0.5">till {formattedEndDate}</p>}
              {!isTrialing && !cancelAtPeriodEnd && <p className="text-xs text-[#A1A1A6] mt-0.5">{currentPlan?.price} kr</p>}
            </div>
            <div className="p-4">
              <p className="text-xs text-[#A1A1A6]">Uppdrag kvar</p>
              <p className="text-lg font-semibold text-white mt-1">{monthlyLimit === -1 ? "Obegränsat" : `${Math.max(0, monthlyLimit - monthlyUsage)} av ${monthlyLimit}`}</p>
              {monthlyLimit > 0 && (
                <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${Math.min(100, (monthlyUsage / monthlyLimit) * 100)}%` }} />
                </div>
              )}
            </div>
          </div>

          {cancelAtPeriodEnd && (
            <div className="mt-5 rounded-2xl border border-white/15 p-4">
              <p className="font-medium text-white">Ditt abonnemang avslutas {formattedEndDate}</p>
              <p className="text-sm text-[#A1A1A6] mt-1 mb-3">Du har full tillgång fram till dess.</p>
              <Button onClick={handleReactivate} disabled={isReactivating} size="sm" className="gap-2 rounded-full bg-white text-black hover:bg-white/90">
                {isReactivating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                Behåll abonnemanget
              </Button>
            </div>
          )}

          {limitReached && (
            <div className="mt-5 rounded-2xl border border-white/15 p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
              <p className="text-sm text-[#E5E5EA]">Månadens uppdrag är slut. Byt till en större plan för fler.</p>
            </div>
          )}
        </div>

        {!cancelAtPeriodEnd && (
          <div className="border-t border-white/10 p-6 sm:p-7">
            <p className="text-sm font-semibold text-white mb-3">Byt plan</p>
            <div className="space-y-2">
              {planOrder.map((id) => {
                const p = SUBSCRIPTION_PLANS[id];
                const isCurrent = id === plan;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={isCurrent || !!loadingPlan}
                    onClick={() => setConfirmPlan(id)}
                    className={cn(
                      "w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors border",
                      isCurrent ? "bg-white text-black border-white" : "border-white/10 hover:border-white/30 hover:bg-white/5"
                    )}
                  >
                    <div className="flex-1 min-w-0">
                      <p className={cn("font-semibold", isCurrent ? "text-black" : "text-white")}>{p.name}</p>
                      <p className={cn("text-xs mt-0.5", isCurrent ? "text-black/60" : "text-[#A1A1A6]")}>
                        {p.monthlyLimit === -1 ? "Obegränsat antal uppdrag" : `${p.monthlyLimit} uppdrag/mån`}
                        {id === "premium" ? " · ingen provperiod" : ""}
                      </p>
                    </div>
                    {loadingPlan === id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <span className={cn("text-sm font-semibold tabular-nums", isCurrent ? "text-black" : "text-white")}>
                        {isCurrent ? "Nuvarande" : `${p.price} kr/mån`}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowCancelDialog(true)}
              className="mt-5 inline-flex items-center gap-2 text-sm text-[#A1A1A6] hover:text-red-300 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Avsluta abonnemang
            </button>
          </div>
        )}

        <CancelSubscriptionDialog open={showCancelDialog} onOpenChange={setShowCancelDialog} onConfirm={handleCancel} endDate={formattedEndDate} />

        <AlertDialog open={!!confirmPlan} onOpenChange={(o) => !o && setConfirmPlan(null)}>
          <AlertDialogContent className="bg-[#1C1C1E] border-white/10">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-white">Byt till {confirmPlan ? SUBSCRIPTION_PLANS[confirmPlan].name : ""}?</AlertDialogTitle>
              <AlertDialogDescription className="text-[#E5E5EA]">{confirmText}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full bg-transparent border-white/15 text-white hover:bg-white/5">Avbryt</AlertDialogCancel>
              <AlertDialogAction onClick={() => confirmPlan && handleChangePlan(confirmPlan)} className="rounded-full bg-white text-black hover:bg-white/90">
                {isTrialing && isPremiumTarget ? `Betala ${SUBSCRIPTION_PLANS.premium.price} kr` : "Byt plan"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="premium-card p-6 sm:p-7">
        <div className="flex items-center gap-2.5 mb-2">
          <Receipt className="w-4 h-4 text-white" />
          <h4 className="font-semibold text-white">Kvitton</h4>
        </div>
        <InvoicesList />
      </div>
    </div>
  );
};

export default SubscriptionTab;
