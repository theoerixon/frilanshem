import { useCallback, useLayoutEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { supabase } from "@/integrations/supabase/client";
import { getStripe } from "@/lib/stripeClient";
import { SUBSCRIPTION_PLANS, type SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { Button } from "@/components/ui/button";

interface Props {
  plan: SubscriptionPlanId;
  freelancerName?: string;
  onBack: () => void;
}

/** Inbäddad Stripe-betalning som visas direkt på Frilanshem. */
const EmbeddedSubscriptionCheckout = ({ plan, freelancerName, onBack }: Props) => {
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const details = SUBSCRIPTION_PLANS[plan];

  useLayoutEffect(() => {
    const resetScroll = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    resetScroll();
    requestAnimationFrame(resetScroll);
  }, [plan]);

  const fetchClientSecret = useCallback(async () => {
    const { data, error: fnError } = await supabase.functions.invoke("create-subscription", {
      body: { plan, freelancerName, embedded: true },
    });
    if (fnError || !data?.clientSecret) {
      setError("Kunde inte starta betalningen. Försök igen.");
      throw new Error(fnError?.message || "Ingen betalsession");
    }
    setReady(true);
    return data.clientSecret as string;
  }, [plan, freelancerName]);

  const stripePromise = getStripe();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-2xl space-y-4 pb-24 md:pb-0"
    >
      <div className="flex items-center justify-between gap-4 px-1">
        <Button
          type="button"
          onClick={onBack}
          variant="outline"
          size="sm"
          className="rounded-full border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Tillbaka
        </Button>
        <div className="text-right">
          <p className="text-sm font-medium text-foreground">{details.name}</p>
          <p className="text-xs text-muted-foreground">{details.price} kr/månad</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {!ready && !error && (
          <div className="flex min-h-72 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Förbereder säker betalning...
          </div>
        )}
        {error ? (
          <div className="px-6 py-12 text-center text-sm text-destructive">{error}</div>
        ) : (
          stripePromise && (
            <div className={ready ? "p-1 sm:p-3" : "h-0 overflow-hidden"}>
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{ fetchClientSecret }}
              >
                <EmbeddedCheckout className="w-full" />
              </EmbeddedCheckoutProvider>
            </div>
          )
        )}
      </div>

      <p className="flex items-center justify-center gap-2 px-4 text-center text-xs text-muted-foreground">
        <ShieldCheck className="w-3.5 h-3.5" />
        Krypterad och säker betalning via Stripe
      </p>
    </motion.div>
  );
};

export default EmbeddedSubscriptionCheckout;
