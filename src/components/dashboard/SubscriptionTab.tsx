import { useState } from "react";
import { CreditCard, Crown, Zap, ExternalLink, Loader2, AlertCircle } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { SUBSCRIPTION_PLANS } from "@/lib/subscriptionPlans";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const SubscriptionTab = () => {
  const {
    subscribed,
    plan,
    subscriptionEnd,
    monthlyUsage,
    monthlyLimit,
    loading,
    openPortal,
    refresh,
  } = useSubscription();
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);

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

  return (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <div
        className={`relative overflow-hidden rounded-2xl p-[1px] ${
          plan === "premium"
            ? "bg-gradient-to-br from-amber-500 via-yellow-400 to-amber-500"
            : "bg-gradient-to-br from-zinc-400 via-zinc-300 to-zinc-400"
        }`}
      >
        <div className="relative bg-card rounded-2xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center ${
                  plan === "premium"
                    ? "bg-gradient-to-br from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/30"
                    : "bg-gradient-to-br from-zinc-400 to-zinc-600"
                }`}
              >
                {plan === "premium" ? (
                  <Crown className="w-7 h-7 text-black" />
                ) : (
                  <Zap className="w-7 h-7 text-white" />
                )}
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

            {subscribed && (
              <span
                className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                  plan === "premium"
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "bg-zinc-700 text-zinc-300"
                }`}
              >
                Aktiv
              </span>
            )}
          </div>

          {subscribed ? (
            <>
              {/* Subscription details */}
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-sm text-muted-foreground mb-1">Nästa betalning</p>
                  <p className="font-medium">{formattedEndDate}</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-sm text-muted-foreground mb-1">Uppdrag denna månad</p>
                  <p className="font-medium">
                    {monthlyUsage} {monthlyLimit > 0 ? `/ ${monthlyLimit}` : "(obegränsat)"}
                  </p>
                </div>
              </div>

              {/* Usage warning for Bas plan */}
              {plan === "bas" && monthlyUsage >= 3 && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-500">Månadsgräns nådd</p>
                    <p className="text-sm text-amber-500/70 mt-1">
                      Du har nått maxgränsen på 3 uppdrag denna månad. Uppgradera till Premium för
                      obegränsat antal uppdrag.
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
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          plan === "premium" ? "bg-amber-400" : "bg-zinc-400"
                        }`}
                      />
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

                {plan === "bas" && (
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
            </>
          ) : (
            <div className="text-center py-6">
              <p className="text-muted-foreground mb-4">
                Du har inget aktivt abonnemang. Välj en plan för att börja ta emot uppdrag.
              </p>
              <Button
                onClick={() => (window.location.href = "/for-frilansare")}
                className="gap-2"
              >
                Välj abonnemang
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Plan comparison info */}
      {subscribed && plan === "bas" && (
        <div className="bg-gradient-to-br from-amber-500/5 to-yellow-500/5 border border-amber-500/20 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Crown className="w-6 h-6 text-amber-400" />
            <h4 className="font-semibold text-amber-100">Fördelar med Premium</h4>
          </div>
          <ul className="space-y-2 text-sm text-amber-100/70">
            <li>✓ Obegränsat antal uppdrag varje månad</li>
            <li>✓ Tillgång till exklusiv gemenskapschatt med andra frilansare</li>
            <li>✓ Prioriterad support</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default SubscriptionTab;
