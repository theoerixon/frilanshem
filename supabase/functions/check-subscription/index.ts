import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { getTrialEligibility } from "../_shared/trial-eligibility.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Current live products/prices (must match src/lib/subscriptionPlans.ts)
const PRODUCTS: Record<string, string> = {
  "prod_TySOrdOtI6mpGN": "bas",
  "prod_TySPW7625PPM2Q": "pro",
  "prod_TySRYatqXgVa4E": "premium",
  // Legacy products (kept so older subscriptions keep working)
  "prod_TsTrtu0z6HcHjg": "bas",
  "prod_TxL1jTOt0YOLo6": "pro",
  "prod_TsTrfo3exPZuxi": "premium",
};

const PRICES: Record<string, string> = {
  "price_1T0VTlGzrFFVywTFpMsWKPKk": "bas",
  "price_1T0VUuGzrFFVywTFqJkYvJZ1": "pro",
  "price_1T0VWhGzrFFVywTFggg2DC5M": "premium",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

/** Safely convert a Stripe timestamp (unix seconds or ISO string) to ISO string */
function toISO(value: unknown): string | null {
  try {
    if (typeof value === "number" && value > 0) {
      return new Date(value * 1000).toISOString();
    }
    if (typeof value === "string" && value.length > 0) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) return d.toISOString();
    }
  } catch { /* ignore */ }
  return null;
}

const UNSUBSCRIBED = {
  subscribed: false, plan: null, subscription_end: null,
  can_accept_assignments: false, monthly_usage: 0, monthly_limit: 0,
  is_trialing: false, cancel_at_period_end: false,
  trial_eligible: false,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify(UNSUBSCRIBED), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);

    if (userError || !userData?.user?.email) {
      logStep("Auth failed", { error: userError?.message });
      return new Response(JSON.stringify(UNSUBSCRIBED), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }
    const user = userData.user;
    const trialEligible = await getTrialEligibility(supabaseClient, user.id);
    logStep("User authenticated", { userId: user.id, email: user.email });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No Stripe customer found");
      return new Response(JSON.stringify({ ...UNSUBSCRIBED, trial_eligible: trialEligible }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    // Check for BOTH active AND trialing subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 10,
    });

    // Find the best subscription: active > trialing > others
    const activeSub = subscriptions.data.find(s => s.status === "active")
      || subscriptions.data.find(s => s.status === "trialing");

    if (!activeSub) {
      logStep("No active or trialing subscription found");

      // Mark subscription as cancelled in DB if exists
      const { data: profile } = await supabaseClient
        .from("freelancer_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        await supabaseClient
          .from("freelancer_subscriptions")
          .update({ status: "cancelled", updated_at: new Date().toISOString() })
          .eq("freelancer_id", profile.id);
      }

      return new Response(JSON.stringify({ ...UNSUBSCRIBED, trial_eligible: trialEligible }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }

    // We have an active or trialing subscription
    const isTrialing = activeSub.status === "trialing";
    const subscriptionEnd = toISO(activeSub.current_period_end);
    const periodStartISO = toISO(activeSub.current_period_start);

    // For trialing subs, also check trial_end
    const trialEnd = isTrialing ? toISO(activeSub.trial_end) : null;

    const item = activeSub.items.data[0];
    const productId = typeof item.price.product === "string" ? item.price.product : item.price.product?.id;
    const metaPlan = (activeSub.metadata?.plan as string) || null;
    const plan =
      (productId ? PRODUCTS[productId] : null) ||
      PRICES[item.price.id] ||
      (metaPlan && ["bas", "pro", "premium"].includes(metaPlan) ? metaPlan : null);

    // Period end can sit on the subscription item on newer API versions
    const periodEnd = subscriptionEnd
      || toISO((item as unknown as { current_period_end?: number }).current_period_end);

    logStep("Subscription found", {
      subscriptionId: activeSub.id,
      status: activeSub.status,
      plan,
      isTrialing,
      endDate: subscriptionEnd,
      trialEnd,
    });

    // Get freelancer profile
    const { data: profile } = await supabaseClient
      .from("freelancer_profiles")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profile) {
      // Upsert subscription record — treat trialing as active
      const upsertData: Record<string, unknown> = {
        freelancer_id: profile.id,
        plan: plan as "bas" | "pro" | "premium",
        stripe_customer_id: customerId,
        stripe_subscription_id: activeSub.id,
        status: "active",
        updated_at: new Date().toISOString(),
      };
      upsertData.current_period_start = periodStartISO || toISO((item as unknown as { current_period_start?: number }).current_period_start);
      upsertData.current_period_end = trialEnd || periodEnd;

      const { error: syncError } = await supabaseClient
        .from("freelancer_subscriptions")
        .upsert(upsertData, { onConflict: "freelancer_id" });
      if (syncError) throw syncError;

      // Get monthly usage
      const currentMonth = new Date().toISOString().slice(0, 7);
      const { data: usage } = await supabaseClient
        .from("monthly_assignment_usage")
        .select("accepted_count")
        .eq("freelancer_id", profile.id)
        .eq("month_year", currentMonth)
        .maybeSingle();

      const monthlyUsage = usage?.accepted_count || 0;
      const monthlyLimit = plan === "premium" ? -1 : plan === "pro" ? 5 : plan === "bas" ? 3 : 0;
      const canAcceptAssignments = monthlyLimit === -1 || (monthlyLimit > 0 && monthlyUsage < monthlyLimit);

      return new Response(JSON.stringify({
        subscribed: true,
        trial_eligible: false,
        plan,
        subscription_end: trialEnd || periodEnd,
        renews_at: periodEnd,
        trial_end: trialEnd,
        can_accept_assignments: canAcceptAssignments,
        monthly_usage: monthlyUsage,
        monthly_limit: monthlyLimit,
        monthly_remaining: monthlyLimit === -1 ? -1 : Math.max(0, monthlyLimit - monthlyUsage),
        is_trialing: isTrialing,
        cancel_at_period_end: activeSub.cancel_at_period_end || false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }

    // No profile found but subscription exists
    return new Response(JSON.stringify({
      subscribed: true,
      trial_eligible: false,
      plan,
      subscription_end: trialEnd || periodEnd,
      renews_at: periodEnd,
      trial_end: trialEnd,
      can_accept_assignments: false,
      monthly_usage: 0,
      monthly_limit: 0,
      monthly_remaining: 0,
      is_trialing: isTrialing,
      cancel_at_period_end: activeSub.cancel_at_period_end || false,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500,
    });
  }
});
