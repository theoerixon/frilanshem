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
  const { subscribed, plan, subscriptionEnd, monthlyUsage, monthlyLimit, isTrialing, cancelAtPeriodEnd, loading, cancelSubscription, reactivateSubscription, refresh } = useSubscription();
  const { user } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanId | null>(null);
  const [confirmPlan, setConfirmPlan] = useState<SubscriptionPlanId | null>(null);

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

  if (checkoutPlan) {
    return (
      <EmbeddedSubscriptionCheckout plan={checkoutPlan} onBack={() => setCheckoutPlan(null)} />
    );
  }

  if (!subscribed) {
    return (
      <div className="space-y-8">
        <div className="text-center mb-2 space-y-2">
          <h3 className="text-xl font-semibold text-[#F5F5F7]">Välj ditt abonnemang</h3>
          <p className="text-sm text-[#A1A1A6] max-w-md mx-auto leading-relaxed">Välj den plan som passar dig bäst för att börja ta emot uppdrag.</p>
        </div>
        <SubscriptionPlanCards onSelectPlan={handleSelectPlan} />
      </div>
    );
  }

  const style = plan ? planStyles[plan] : planStyles.bas;
  const Icon = style.icon;

  return (
    <div className="space-y-6">
      <div className="premium-card overflow-hidden">
        <div className="relative p-6">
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
              <span className={cn(
                "text-xs font-medium px-3 py-1.5 rounded-full border",
                cancelAtPeriodEnd
                  ? "bg-red-500/10 text-red-400 border-red-500/30"
                  : "bg-white/10 text-[#F5F5F7] border-[#2A2A2E]"
              )}>
                {cancelAtPeriodEnd ? "Avslutas" : isTrialing ? "Provperiod" : "Aktiv"}
              </span>
              {daysLeft !== null && (
                <span className="text-xs text-[#A1A1A6] font-medium">{daysLeft} {daysLeft === 1 ? "dag" : "dagar"} kvar</span>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div className="premium-subcard p-4">
              <p className="text-sm text-[#A1A1A6] mb-1">{cancelAtPeriodEnd ? "Abonnemang avslutas" : isTrialing ? "Provperiod slutar" : "Nästa betalning"}</p>
              <p className="font-medium text-[#F5F5F7]">{formattedEndDate}</p>
            </div>
            <div className="premium-subcard p-4">
              <p className="text-sm text-[#A1A1A6] mb-1">Uppdrag denna månad</p>
              <p className="font-medium text-[#F5F5F7]">{remainingText}</p>
              {monthlyLimit > 0 && (
                <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F5F5F7] transition-all duration-500"
                    style={{ width: `${Math.min(100, (monthlyUsage / monthlyLimit) * 100)}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {cancelAtPeriodEnd && (
            <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <RotateCcw className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-[#F5F5F7]">Ditt abonnemang avslutas snart</p>
                  <p className="text-sm text-[#A1A1A6] mt-1 mb-3">
                    Du har tillgång till alla funktioner fram till {formattedEndDate}. Ångra uppsägningen för att behålla ditt abonnemang.
                  </p>
                  <Button
                    onClick={handleReactivate}
                    disabled={isReactivating}
                    size="sm"
                    className="gap-2 bg-white text-black hover:bg-white/90"
                  >
                    {isReactivating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                    Återaktivera abonnemang
                  </Button>
                </div>
              </div>
            </div>
          )}

          {!cancelAtPeriodEnd && plan === "bas" && monthlyUsage >= 3 && (
            <div className="premium-subcard p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#A1A1A6] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#F5F5F7]">Månadsgräns nådd</p>
                <p className="text-sm text-[#A1A1A6] mt-1">Uppgradera till Pro eller Premium för fler uppdrag.</p>
              </div>
            </div>
          )}

          {!cancelAtPeriodEnd && plan === "pro" && monthlyUsage >= 5 && (
            <div className="premium-subcard p-4 mb-6 flex items-start gap-3">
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

          {!cancelAtPeriodEnd && (
            <div className="space-y-3 mb-6">
              <p className="text-sm font-medium text-[#A1A1A6]">Byt plan</p>
              <div className="grid grid-cols-3 gap-2">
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
                        "premium-subcard p-3 text-left transition-colors disabled:cursor-default",
                        isCurrent ? "border border-[#F5F5F7]/60" : "hover:bg-white/5"
                      )}
                    >
                      <p className="text-sm font-semibold text-[#F5F5F7]">{p.name}</p>
                      <p className="text-xs text-[#A1A1A6]">{p.price} kr/mån</p>
                      <p className="text-xs text-[#A1A1A6] mt-1">{isCurrent ? "Nuvarande" : p.monthlyLimit === -1 ? "Obegränsat" : `${p.monthlyLimit} uppdrag`}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {!cancelAtPeriodEnd && (
              <Button
                onClick={() => setShowCancelDialog(true)}
                variant="ghost"
                className="gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <XCircle className="w-4 h-4" />
                Avsluta abonnemang
              </Button>
            )}
          </div>

          <CancelSubscriptionDialog
            open={showCancelDialog}
            onOpenChange={setShowCancelDialog}
            onConfirm={handleCancel}
            endDate={formattedEndDate}
          />

          <AlertDialog open={!!confirmPlan} onOpenChange={(o) => !o && setConfirmPlan(null)}>
            <AlertDialogContent className="bg-[#1C1C1E] border-[#2A2A2E]">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-[#F5F5F7]">Byt till {confirmPlan ? SUBSCRIPTION_PLANS[confirmPlan].name : ""}?</AlertDialogTitle>
                <AlertDialogDescription className="text-[#A1A1A6]">
                  {confirmPlan && (isTrialing
                    ? `Planen byts direkt. Efter provperioden kostar den ${SUBSCRIPTION_PLANS[confirmPlan].price} kr/månad.`
                    : plan && SUBSCRIPTION_PLANS[confirmPlan].price > SUBSCRIPTION_PLANS[plan].price
                      ? `Planen byts direkt och mellanskillnaden för resten av perioden debiteras nu. Därefter ${SUBSCRIPTION_PLANS[confirmPlan].price} kr/månad.`
                      : `Planen byts direkt och mellanskillnaden dras av på nästa faktura. Därefter ${SUBSCRIPTION_PLANS[confirmPlan].price} kr/månad.`)}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-transparent border-[#2A2A2E] text-[#F5F5F7] hover:bg-white/5">Avbryt</AlertDialogCancel>
                <AlertDialogAction onClick={() => confirmPlan && handleChangePlan(confirmPlan)} className="bg-white text-black hover:bg-white/90">Byt plan</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="premium-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <Receipt className="w-5 h-5 text-[#F5F5F7]" />
          <h4 className="font-semibold text-[#F5F5F7]">Fakturor & kvitton</h4>
        </div>
        <InvoicesList />
      </div>

      {plan !== "premium" && (
        <div className="premium-card p-6">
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
