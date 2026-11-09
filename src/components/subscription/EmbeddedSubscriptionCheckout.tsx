import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { supabase } from "@/integrations/supabase/client";
import { getStripe } from "@/lib/stripeClient";
import { SUBSCRIPTION_PLANS, type SubscriptionPlanId } from "@/lib/subscriptionPlans";
import { Button } from "@/components/ui/button";

interface Props {
  plan: SubscriptionPlanId;
  freelancerName?: string;
  onBack: () => void;
  /** When set, the form saves a card and switches the existing subscription instead of creating a new one. */
  onPlanChanged?: () => void;
}

/** Dark, monochrome Stripe Elements appearance matching Frilanshems theme. */
export const appearance = {
  theme: "night" as const,
  variables: {
    colorPrimary: "#F5F5F7",
    colorBackground: "#1C1C1E",
    colorText: "#F5F5F7",
    colorTextPlaceholder: "#98989D",
    colorTextSecondary: "#98989D",
    colorDanger: "#ef4444",
    colorSuccess: "#10b981",
    borderRadius: "12px",
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
  },
};

export function CheckoutForm({
  clientSecret,
  type,
  customerId,
  plan,
  onBack,
  onPlanChanged,
  trialEligible,
  onPaymentRequired,
}: {
  trialEligible: boolean;
  onPaymentRequired?: (secret: string) => void;
  onPlanChanged?: () => void;
  clientSecret: string;
  type: "payment" | "setup";
  customerId?: string;
  plan: SubscriptionPlanId;
  onBack: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const details = SUBSCRIPTION_PLANS[plan];
  const isChange = Boolean(onPlanChanged);
  const isTrial = !isChange && trialEligible;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);
    // Safety net: never leave the button stuck on "Bearbetar..." if a wallet sheet is dismissed silently.
    const watchdog = window.setTimeout(() => {
      setLoading(false);
      setError("Betalningen avbröts eller tog för lång tid. Försök igen eller välj kort.");
    }, 90000);
    try {

    // Validate form data
    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message || "Kontrollera dina uppgifter och försök igen.");
      setLoading(false);
      return;
    }

    if (type === "payment") {
      // Non-trial: confirm payment directly
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret,
        redirect: "if_required",
        confirmParams: {
          return_url: `${window.location.origin}/prenumeration/tack?plan=${plan}`,
        },
      });

      if (confirmError) {
        setError(confirmError.message || "Betalningen kunde inte bekräftas.");
        setLoading(false);
      } else {
        if (paymentIntent?.status === "succeeded" || paymentIntent?.status === "processing") {
          window.location.href = `/prenumeration/tack?plan=${plan}`;
        } else {
          setError("Betalningen slutfördes inte. Försök igen eller välj ett annat betalsätt.");
          setLoading(false);
        }
      }
    } else if (type === "setup") {
      // Confirm setup (save card), then create subscription in Phase 2
      const returnUrl = `${window.location.origin}/prenumeration/tack?plan=${plan}&customer=${customerId}${isTrial ? "&trial=1" : ""}${isChange ? "&change=1" : ""}`;
      const { error: confirmError, setupIntent } = await stripe.confirmSetup({
        elements,
        clientSecret,
        redirect: "if_required",
        confirmParams: {
          return_url: returnUrl,
        },
      });

      if (confirmError) {
        setError(confirmError.message || "Kortet kunde inte sparas.");
        setLoading(false);
        return;
      }

      if (setupIntent && setupIntent.status === "succeeded") {
        // Setup succeeded — now create the subscription via Phase 2
        const pmId = typeof setupIntent.payment_method === "string"
          ? setupIntent.payment_method
          : (setupIntent.payment_method as any)?.id;

        if (!pmId) {
          setError("Kunde inte spara kortet. Försök igen.");
          setLoading(false);
          return;
        }

        if (isChange) {
          const { data, error: fnError } = await supabase.functions.invoke("change-subscription-plan", {
            body: { plan, paymentMethodId: pmId },
          });
          if (fnError || data?.error || data?.needsPaymentMethod) {
            setError("Betalningen kunde inte genomföras. Kontrollera kortet och försök igen.");
            setLoading(false);
          } else {
            onPlanChanged?.();
          }
          return;
        }

        const { data, error: fnError } = await supabase.functions.invoke("create-subscription", {
          body: {
            plan,
            embedded: true,
            step: "confirm",
            customerId,
            paymentMethodId: pmId,
            setupIntentId: setupIntent.id,
          },
        });

        if (fnError || data?.error) {
          setError(fnError?.message || data?.error || "Kunde inte skapa prenumeration.");
          setLoading(false);
        } else if (data.requiresPayment && data.clientSecret) {
          onPaymentRequired?.(data.clientSecret);
          setLoading(false);
        } else {
          window.location.href = `/prenumeration/tack?plan=${plan}`;
        }
      }
      else {
        setError("Betalningen slutfördes inte. Försök igen eller välj ett annat betalsätt.");
        setLoading(false);
      }
    }
    } catch {
      setError("Något gick fel. Försök igen.");
      setLoading(false);
    } finally {
      window.clearTimeout(watchdog);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <PaymentElement
        options={{
          layout: { type: "accordion", defaultCollapsed: false, radios: "always", spacedAccordionItems: true },
          wallets: { applePay: "auto", googlePay: "auto" },
          fields: {
            billingDetails: {
              name: "auto" as const,
              email: "never" as const,
            },
          },
          defaultValues: {
            billingDetails: {
              address: { country: "SE" },
            },
          },
        }}
      />

      {error && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Button
        type="submit"
        disabled={loading || !stripe || !elements}
        className="w-full h-12 rounded-full font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 bg-white text-black hover:bg-white/95 shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Bearbetar...
          </>
        ) : isChange ? (
          `Betala ${details.price} kr och byt plan`
        ) : isTrial ? (
          "Starta provperiod"
        ) : (
          `Starta abonnemang · ${details.price} kr/månad`
        )}
      </Button>
    </form>
  );
}

const EmbeddedSubscriptionCheckout = ({ plan, freelancerName, onBack, onPlanChanged }: Props) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [type, setType] = useState<"payment" | "setup" | null>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [trialEligible, setTrialEligible] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  useEffect(() => {
    let cancelled = false;
    const fetchSecret = async () => {
      try {
        const { data, error: fnError } = onPlanChanged
          ? await supabase.functions.invoke("change-subscription-plan", { body: { plan, step: "setup" } })
          : await supabase.functions.invoke("create-subscription", {
              body: { plan, freelancerName, embedded: true },
            });
        if (cancelled) return;
        if (fnError || !data?.clientSecret) {
          setError(fnError?.message || data?.error || "Kunde inte starta betalningen.");
          setLoading(false);
          return;
        }
        setClientSecret(data.clientSecret);
        setTrialEligible(!onPlanChanged && data.trialEligible === true);
        setType(data.type);
        setCustomerId(data.customerId);
        setLoading(false);
      } catch {
        if (cancelled) return;
        setError("Kunde inte starta betalningen. Försök igen.");
        setLoading(false);
      }
    };
    fetchSecret();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          <p className="text-xs text-muted-foreground">
            {details.price} kr/månad{!loading && trialEligible ? " · 30 dagar gratis" : ""}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl p-6">
        {loading && (
          <div className="flex min-h-72 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Förbereder säker betalning...
          </div>
        )}
        {error && !loading && (
          <div className="px-6 py-12 text-center text-sm text-destructive">
            {error}
            <button
              onClick={onBack}
              className="mt-4 block mx-auto text-sm text-muted-foreground underline hover:text-foreground"
            >
              Tillbaka
            </button>
          </div>
        )}
        {!loading && !error && clientSecret && stripePromise && type && (
          <Elements key={clientSecret} stripe={stripePromise} options={{ clientSecret, appearance, locale: "sv" }}>
            <CheckoutForm
              clientSecret={clientSecret}
              type={type}
              customerId={customerId || undefined}
              plan={plan}
              onBack={onBack}
              onPlanChanged={onPlanChanged}
              trialEligible={trialEligible}
              onPaymentRequired={(secret) => { setClientSecret(secret); setType("payment"); setTrialEligible(false); }}
            />
          </Elements>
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
