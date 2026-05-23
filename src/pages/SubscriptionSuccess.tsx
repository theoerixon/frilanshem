import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubscription } from "@/hooks/useSubscription";
import { SUBSCRIPTION_PLANS } from "@/lib/subscriptionPlans";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";

const SubscriptionSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refresh, plan, subscribed, loading } = useSubscription();
  const [refreshing, setRefreshing] = useState(true);
  const planParam = searchParams.get("plan") as keyof typeof SUBSCRIPTION_PLANS | null;

  useEffect(() => {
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
  }, [refresh, subscribed]);

  const displayPlan = planParam ? SUBSCRIPTION_PLANS[planParam] : plan ? SUBSCRIPTION_PLANS[plan] : null;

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
