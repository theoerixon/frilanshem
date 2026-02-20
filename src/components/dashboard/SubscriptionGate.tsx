import { motion } from "framer-motion";
import { Lock, CreditCard, Sparkles, CheckCircle2, Crown, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubscription } from "@/hooks/useSubscription";
import { SUBSCRIPTION_PLANS } from "@/lib/subscriptionPlans";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";

interface SubscriptionGateProps {
  children: React.ReactNode;
}

export default function SubscriptionGate({ children }: SubscriptionGateProps) {
  const { subscribed, loading } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscribe = async (plan: "bas" | "pro" | "premium") => {
    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-subscription", {
        body: { plan }
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err) {
      console.error("Error creating subscription:", err);
      toast.error("Kunde inte starta prenumerationen. Försök igen.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (subscribed) {
    return <>{children}</>;
  }

  return (
    <div className="relative min-h-[500px]">
      {/* Blurred background content */}
      <div className="relative">
        <div 
          className="pointer-events-none select-none"
          style={{ 
            filter: "blur(8px)",
            opacity: 0.3
          }}
        >
          {children}
        </div>

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background/95" />
      </div>

      {/* Subscription CTA overlay */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute inset-0 flex items-start justify-center pt-8 px-4 overflow-y-auto"
      >
        <div className="w-full max-w-5xl pb-8">
          {/* Lock icon and message */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/30 mb-6 shadow-lg shadow-primary/10"
            >
              <Lock className="w-10 h-10 text-primary" />
            </motion.div>
            
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Aktivera ditt abonnemang
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto text-base leading-relaxed">
              För att få tillgång till dashboarden och börja ta emot uppdrag behöver du ett aktivt abonnemang.
            </p>
          </div>

          {/* Plan cards - 3 columns */}
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {/* Standard Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="relative bg-card rounded-2xl p-6 border border-border shadow-lg"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Standard</h3>
                  <p className="text-sm text-muted-foreground">Kom igång</p>
                </div>
              </div>

              <div className="mb-4">
                <span className="text-3xl font-bold">{SUBSCRIPTION_PLANS.bas.price}</span>
                <span className="text-muted-foreground"> kr/mån</span>
              </div>

              <ul className="space-y-2 mb-6">
                {SUBSCRIPTION_PLANS.bas.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-green-600 dark:text-green-400 font-medium mb-2">
                🎉 30 dagars gratis provperiod
              </p>

              <Button
                onClick={() => handleSubscribe("bas")}
                disabled={isProcessing}
                variant="outline"
                className="w-full"
              >
                {isProcessing ? "Laddar..." : "Prova gratis i 30 dagar"}
              </Button>
            </motion.div>

            {/* Pro Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="relative bg-gradient-to-br from-sky-50 to-cyan-50 dark:from-sky-950/20 dark:to-cyan-950/20 rounded-2xl p-6 border-2 border-sky-200 dark:border-sky-800 shadow-xl"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-sky-500 to-cyan-400 text-black text-xs font-semibold rounded-full shadow-lg">
                  <Sparkles className="w-3 h-3" />
                  Populärast
                </span>
              </div>

              <div className="flex items-center gap-3 mb-4 mt-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center shadow-lg">
                  <Gem className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Pro</h3>
                  <p className="text-sm text-muted-foreground">Mer kapacitet</p>
                </div>
              </div>

              <div className="mb-4">
                <span className="text-3xl font-bold">{SUBSCRIPTION_PLANS.pro.price}</span>
                <span className="text-muted-foreground"> kr/mån</span>
              </div>

              <ul className="space-y-2 mb-6">
                {SUBSCRIPTION_PLANS.pro.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-sky-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-green-600 dark:text-green-400 font-medium mb-2">
                🎉 30 dagars gratis provperiod
              </p>

              <Button
                onClick={() => handleSubscribe("pro")}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-sky-500 to-cyan-400 text-black hover:shadow-lg hover:shadow-sky-500/30 border-0"
              >
                {isProcessing ? "Laddar..." : "Prova gratis i 30 dagar"}
              </Button>
            </motion.div>

            {/* Premium Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="relative bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20 rounded-2xl p-6 border-2 border-amber-200 dark:border-amber-800 shadow-xl"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-semibold rounded-full shadow-lg">
                  <Crown className="w-3 h-3" />
                  Bästa valet
                </span>
              </div>

              <div className="flex items-center gap-3 mb-4 mt-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg">
                  <Crown className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Premium</h3>
                  <p className="text-sm text-muted-foreground">Obegränsat</p>
                </div>
              </div>

              <div className="mb-4">
                <span className="text-3xl font-bold">{SUBSCRIPTION_PLANS.premium.price}</span>
                <span className="text-muted-foreground"> kr/mån</span>
              </div>

              <ul className="space-y-2 mb-6">
                {SUBSCRIPTION_PLANS.premium.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => handleSubscribe("premium")}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:shadow-lg hover:shadow-amber-500/30 border-0"
              >
                {isProcessing ? "Laddar..." : "Välj Premium"}
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
