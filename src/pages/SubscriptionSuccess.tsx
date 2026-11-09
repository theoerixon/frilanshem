import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, Loader2, ArrowRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubscription } from "@/hooks/useSubscription";
import { SUBSCRIPTION_PLANS } from "@/lib/subscriptionPlans";
import { supabase } from "@/integrations/supabase/client";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
import { Elements } from "@stripe/react-stripe-js";
import { getStripe } from "@/lib/stripeClient";
import { appearance, CheckoutForm } from "@/components/subscription/EmbeddedSubscriptionCheckout";

const SubscriptionSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refresh, plan, subscribed } = useSubscription();
  const [refreshing, setRefreshing] = useState(true);
  const [paymentSecret, setPaymentSecret] = useState<string | null>(null);
  const [setupStatus, setSetupStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
  const planParam = searchParams.get("plan") as keyof typeof SUBSCRIPTION_PLANS | null;
  const setupIntentId = searchParams.get("setup_intent");
  const customerId = searchParams.get("customer");
  const changeFlag = searchParams.get("change");
  const redirectStatus = searchParams.get("redirect_status");

  // Complete the flow after a redirect-based SetupIntent (3DS, Klarna, wallets)
  useEffect(() => {
    if (setupIntentId && customerId && redirectStatus === "succeeded") {
      setSetupStatus("processing");
      const planFromUrl = planParam as string;
      supabase.functions.invoke(changeFlag === "1" ? "change-subscription-plan" : "create-subscription", {
        body: changeFlag === "1" ? { plan: planFromUrl, setupIntentId } : {
          plan: planFromUrl,
          embedded: true,
          step: "confirm",
          customerId,
          setupIntentId,
        },
      }).then(({ data, error }) => {
        if (error || data?.error) {
          console.error("Setup confirm error:", error || data?.error);
          setSetupStatus("error");
        } else if (data?.requiresPayment && data.clientSecret) {
          setPaymentSecret(data.clientSecret);
          setSetupStatus("idle");
        } else {
          setSetupStatus("success");
        }
      }).catch(() => {
        setSetupStatus("error");
      });
    } else if (setupIntentId) {
      setSetupStatus("error");
    } else {
      setSetupStatus("success");
    }
  }, [setupIntentId, changeFlag, customerId, redirectStatus, planParam]);

  // Poll for subscription status
  useEffect(() => {
    if (setupStatus !== "success") return;
    let attempts = 0;
    const maxAttempts = 10;

    const poll = async () => {
      await refresh();
      attempts++;
      if (attempts >= maxAttempts) {
        setRefreshing(false);
      }
    };

    poll();
    const interval = setInterval(async () => {
      if (subscribed || attempts >= maxAttempts) {
        clearInterval(interval);
        setRefreshing(false);
        return;
      }
      await poll();
    }, 3000);

    return () => clearInterval(interval);
  }, [refresh, subscribed, setupStatus]);

  const displayPlan = plan ? SUBSCRIPTION_PLANS[plan] : null;

  if (paymentSecret && planParam && SUBSCRIPTION_PLANS[planParam]) {
    return <PageTransition><div className="min-h-screen bg-background px-5 py-12"><div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-semibold">Slutför betalningen</h1>
      <Elements stripe={getStripe()} options={{ clientSecret: paymentSecret, appearance, locale: "sv" }}>
        <CheckoutForm clientSecret={paymentSecret} type="payment" plan={planParam} trialEligible={false} onBack={() => navigate("/dashboard")} />
      </Elements>
    </div></div></PageTransition>;
  }

  // 3DS redirect processing
  if (setupStatus === "processing") {
    return (
      <PageTransition>
        <SEO
          title="Aktiverar din prenumeration"
          description="Bekräftelse på din prenumeration på Frilanshem."
          canonical="/prenumeration/tack"
          noindex
        />
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full text-center space-y-6">
            <Loader2 className="w-16 h-16 animate-spin text-primary mx-auto" />
            <h1 className="text-2xl font-bold">Aktiverar din prenumeration...</h1>
            <p className="text-muted-foreground">
              Vänta medan vi bekräftar din betalning. Detta kan ta några sekunder.
            </p>
          </div>
        </div>
      </PageTransition>
    );
  }

  // 3DS redirect error
  if (setupStatus === "error") {
    return (
      <PageTransition>
        <SEO
          title="Något gick fel"
          description="Ett fel uppstod vid aktivering av prenumeration."
          canonical="/prenumeration/tack"
          noindex
        />
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
              <AlertCircle className="w-12 h-12 text-destructive" />
            </div>
            <h1 className="text-2xl font-bold">Något gick fel</h1>
            <p className="text-muted-foreground">
              Vi kunde inte aktivera din prenumeration. Försök igen eller kontakta support om problemet kvarstår.
            </p>
            <Button onClick={() => navigate("/dashboard")} className="gap-2">
              Tillbaka till Dashboard
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <SEO
        title="Tack för din prenumeration"
        description="Bekräftelse på din prenumeration på Frilanshem. Kom igång med att ta emot uppdrag direkt."
        canonical="/prenumeration/tack"
        noindex
      />
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full text-center space-y-6">
          {refreshing && !subscribed ? (
            <>
              <Loader2 className="w-16 h-16 animate-spin text-primary mx-auto" />
              <h1 className="text-2xl font-bold">Aktiverar din prenumeration...</h1>
              <p className="text-muted-foreground">
                Vänta medan vi bekräftar din betalning. Detta kan ta några sekunder.
              </p>
            </>
          ) : !subscribed ? (
            <>
              <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground" />
              <h1 className="text-2xl font-bold">Betalningen är inte bekräftad</h1>
              <p className="text-muted-foreground">Ditt abonnemang är inte aktivt ännu. Kontrollera status innan du försöker betala igen.</p>
              <Button onClick={() => { setRefreshing(true); void refresh(); }}>Kontrollera status</Button>
              <Button variant="ghost" onClick={() => navigate("/dashboard")}>Tillbaka till mitt konto</Button>
            </>
          ) : (
            <>
              <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h1 className="text-2xl font-bold">Betalning genomförd!</h1>
              <p className="text-muted-foreground">
                {displayPlan
                  ? `Du har nu en aktiv ${displayPlan.name}-prenumeration. Välkommen!`
                  : "Din prenumeration är nu aktiv. Välkommen!"}
              </p>
              <Button onClick={() => navigate("/dashboard?from_success=true")} className="gap-2">
                Gå till Dashboard
                <ArrowRight className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default SubscriptionSuccess;
