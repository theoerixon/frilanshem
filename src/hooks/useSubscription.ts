import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

interface SubscriptionStatus {
  subscribed: boolean;
  plan: "bas" | "pro" | "premium" | null;
  subscriptionEnd: string | null;
  canAcceptAssignments: boolean;
  monthlyUsage: number;
  monthlyLimit: number;
  monthlyRemaining: number;
  renewsAt: string | null;
  trialEnd: string | null;
  isTrialing: boolean;
  trialEligible: boolean;
  cancelAtPeriodEnd: boolean;
  loading: boolean;
  error: string | null;
}

export function useSubscription() {
  const { user } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus>({
    subscribed: false,
    plan: null,
    subscriptionEnd: null,
    canAcceptAssignments: false,
    monthlyUsage: 0,
    monthlyLimit: 0,
    monthlyRemaining: 0,
    renewsAt: null,
    trialEnd: null,
    isTrialing: false,
    trialEligible: false,
    cancelAtPeriodEnd: false,
    loading: true,
    error: null,
  });

  const checkSubscription = useCallback(async () => {
    if (!user) {
      setStatus((prev) => ({ ...prev, loading: false }));
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");

      if (error) {
        throw error;
      }

      setStatus({
        subscribed: data.subscribed,
        plan: data.plan,
        subscriptionEnd: data.subscription_end,
        canAcceptAssignments: data.can_accept_assignments,
        monthlyUsage: data.monthly_usage,
        monthlyLimit: data.monthly_limit,
        monthlyRemaining: data.monthly_remaining ?? (data.monthly_limit === -1 ? -1 : Math.max(0, (data.monthly_limit || 0) - (data.monthly_usage || 0))),
        renewsAt: data.renews_at ?? data.subscription_end ?? null,
        trialEnd: data.trial_end ?? null,
        isTrialing: data.is_trialing || false,
        trialEligible: data.trial_eligible === true,
        cancelAtPeriodEnd: data.cancel_at_period_end || false,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error("Error checking subscription:", err);
      setStatus((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to check subscription",
      }));
    }
  }, [user]);

  useEffect(() => {
    checkSubscription();

    // Refresh subscription status every minute
    const interval = setInterval(checkSubscription, 60000);
    return () => clearInterval(interval);
  }, [checkSubscription]);

  const openPortal = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("subscription-portal");
      if (error) throw error;
      if (data?.url) window.open(data.url, "_blank");
    } catch (err) {
      console.error("Error opening portal:", err);
      throw err;
    }
  };

  const cancelSubscription = async () => {
    const { error } = await supabase.functions.invoke("cancel-subscription");
    if (error) throw error;
    await checkSubscription();
  };

  const reactivateSubscription = async () => {
    const { error } = await supabase.functions.invoke("reactivate-subscription");
    if (error) throw error;
    await checkSubscription();
  };

  return {
    ...status,
    refresh: checkSubscription,
    openPortal,
    cancelSubscription,
    reactivateSubscription,
  };
}
