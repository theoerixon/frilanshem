import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { supabase } from "@/integrations/supabase/client";
import { getStripe } from "@/lib/stripeClient";
import { SUBSCRIPTION_PLANS, type SubscriptionPlanId } from "@/lib/subscriptionPlans";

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

  const fetchClientSecret = useCallback(async () => {
    const { data, error: fnError } = await supabase.functions.invoke("create-subscription", {
      body: { plan, freelancerName, embedded: true },
    });
    if (fnError || !data?.clientSecret) {
      setError("Kunde inte starta betalningen. Försök igen.");
      throw new Error(fnError?.message || "Ingen betalsession");
    }
    return data.clientSecret as string;
  }, [plan, freelancerName]);

  const stripePromise = getStripe();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="space-y-5"
    >
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-full border border-[#2A2A2E] bg-[#1C1C1E] text-sm text-[#A1A1A6] hover:text-[#F5F5F7] hover:border-white/25 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Tillbaka
        </button>
        <div className="text-right">
          <p className="text-sm font-medium text-[#F5F5F7]">{details.name}</p>
          <p className="text-xs text-[#A1A1A6]">{details.price} kr/månad</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2A2A2E] bg-white overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        {!ready && !error && (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#6E6E73]">
            <Loader2 className="w-4 h-4 animate-spin" />
            Förbereder säker betalning...
          </div>
        )}
        {error ? (
          <div className="py-12 text-center text-sm text-red-500">{error}</div>
        ) : (
          stripePromise && (
            <div className={ready ? "p-2 sm:p-4" : "h-0 overflow-hidden"}>
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{ fetchClientSecret, onComplete: () => setReady(true) }}
              >
                <EmbeddedCheckout onReady={() => setReady(true)} className="w-full" />
              </EmbeddedCheckoutProvider>
            </div>
          )
        )}
      </div>

      <p className="flex items-center justify-center gap-2 text-xs text-[#A1A1A6]">
        <ShieldCheck className="w-3.5 h-3.5" />
        Säker betalning – kortuppgifter hanteras krypterat av Stripe
      </p>
    </motion.div>
  );
};

export default EmbeddedSubscriptionCheckout;
