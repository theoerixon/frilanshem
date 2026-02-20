import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PRODUCTS = {
  "prod_TsTrtu0z6HcHjg": "bas",
  "prod_TxL1jTOt0YOLo6": "pro",
  "prod_TsTrfo3exPZuxi": "premium",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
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
      return new Response(JSON.stringify({ 
        subscribed: false, plan: null, subscription_end: null,
        can_accept_assignments: false, monthly_usage: 0, monthly_limit: 0,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    
    if (userError || !userData?.user?.email) {
      logStep("Auth failed, returning unsubscribed", { error: userError?.message });
      return new Response(JSON.stringify({ 
        subscribed: false, plan: null, subscription_end: null,
        can_accept_assignments: false, monthly_usage: 0, monthly_limit: 0,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 });
    }
    const user = userData.user;
    
    logStep("User authenticated", { userId: user.id, email: user.email });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No Stripe customer found");
      return new Response(JSON.stringify({ 
        subscribed: false,
        plan: null,
        subscription_end: null,
        can_accept_assignments: false,
        monthly_usage: 0,
        monthly_limit: 0,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    const hasActiveSub = subscriptions.data.length > 0;
    let plan: string | null = null;
    let subscriptionEnd: string | null = null;
    let stripeSubscriptionId: string | null = null;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      stripeSubscriptionId = subscription.id;
      
      // Safely handle period end - could be number (unix) or string
      const periodEnd = subscription.current_period_end;
      const periodStart = subscription.current_period_start;
      logStep("Raw Stripe period values", { periodEnd, periodStart, typeEnd: typeof periodEnd, typeStart: typeof periodStart });
      
      try {
        if (typeof periodEnd === 'number') {
          subscriptionEnd = new Date(periodEnd * 1000).toISOString();
        } else if (periodEnd) {
          subscriptionEnd = new Date(String(periodEnd)).toISOString();
        }
      } catch (e) {
        logStep("Warning: Could not parse period_end", { periodEnd });
        subscriptionEnd = null;
      }

      let periodStartISO: string | null = null;
      try {
        if (typeof periodStart === 'number') {
          periodStartISO = new Date(periodStart * 1000).toISOString();
        } else if (periodStart) {
          periodStartISO = new Date(String(periodStart)).toISOString();
        }
      } catch (e) {
        logStep("Warning: Could not parse period_start", { periodStart });
      }
      
      const productId = subscription.items.data[0].price.product as string;
      plan = PRODUCTS[productId as keyof typeof PRODUCTS] || null;
      
      logStep("Active subscription found", { subscriptionId: subscription.id, plan, endDate: subscriptionEnd });

      // Get freelancer profile
      const { data: profile } = await supabaseClient
        .from("freelancer_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        // Upsert subscription record
        const upsertData: Record<string, unknown> = {
          freelancer_id: profile.id,
          plan: plan as "bas" | "pro" | "premium",
          stripe_customer_id: customerId,
          stripe_subscription_id: stripeSubscriptionId,
          status: "active",
          updated_at: new Date().toISOString(),
        };
        if (periodStartISO) upsertData.current_period_start = periodStartISO;
        if (subscriptionEnd) upsertData.current_period_end = subscriptionEnd;
        
        await supabaseClient
          .from("freelancer_subscriptions")
          .upsert(upsertData, { onConflict: "freelancer_id" });

        // Get monthly usage for Bas plan
        const currentMonth = new Date().toISOString().slice(0, 7);
        const { data: usage } = await supabaseClient
          .from("monthly_assignment_usage")
          .select("accepted_count")
          .eq("freelancer_id", profile.id)
          .eq("month_year", currentMonth)
          .maybeSingle();

        const monthlyUsage = usage?.accepted_count || 0;
        const monthlyLimit = plan === "bas" ? 3 : plan === "pro" ? 5 : -1; // -1 = unlimited
        const canAcceptAssignments = plan === "premium" || (plan === "pro" ? monthlyUsage < 5 : monthlyUsage < 3);

        return new Response(JSON.stringify({
          subscribed: true,
          plan,
          subscription_end: subscriptionEnd,
          can_accept_assignments: canAcceptAssignments,
          monthly_usage: monthlyUsage,
          monthly_limit: monthlyLimit,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    } else {
      logStep("No active subscription found");
      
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
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      plan,
      subscription_end: subscriptionEnd,
      can_accept_assignments: false,
      monthly_usage: 0,
      monthly_limit: 0,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
