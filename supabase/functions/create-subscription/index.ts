import { trustedOrigin } from "../_shared/trusted-origin.ts";
import { getTrialEligibility } from "../_shared/trial-eligibility.ts";
// Never trust arbitrary checkout return destinations.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PLANS = {
  bas: {
    price_id: "price_1T0VTlGzrFFVywTFpMsWKPKk",
    product_id: "prod_TySOrdOtI6mpGN",
  },
  pro: {
    price_id: "price_1T0VUuGzrFFVywTFqJkYvJZ1",
    product_id: "prod_TySPW7625PPM2Q",
  },
  premium: {
    price_id: "price_1T0VWhGzrFFVywTFggg2DC5M",
    product_id: "prod_TySRYatqXgVa4E",
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const body = await req.json();
    const { plan, freelancerName, embedded, step, customerId: bodyCustomerId, paymentMethodId, setupIntentId } = body;

    if (!plan || !PLANS[plan as keyof typeof PLANS]) {
      throw new Error("Invalid plan selected");
    }

    const selectedPlan = PLANS[plan as keyof typeof PLANS];

    // Require an authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: authData } = await supabaseClient.auth.getUser(token);
    const authUser = authData?.user;

    if (!authUser?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userEmail = authUser.email;

    // Initialize Stripe
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    const stripe = new Stripe(stripeKey, { apiVersion: "2026-03-25.dahlia" });

    // ===== EMBEDDED ELEMENTS FLOW (Payment Element) =====
    if (embedded) {
      // Find or create Stripe customer
      const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
      let customerId: string;
      if (customers.data.length > 0) {
        customerId = customers.data[0].id;
      } else {
        const customer = await stripe.customers.create({
          email: userEmail,
          name: freelancerName || undefined,
        });
        customerId = customer.id;
      }

      // Phase 2: Create subscription after SetupIntent confirmation (trial flow)
      if (step === "confirm") {
        if (typeof setupIntentId !== "string") throw new Error("En bekräftad betalmetod krävs");
        const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);
        if (setupIntent.customer !== customerId || setupIntent.status !== "succeeded" || setupIntent.metadata.plan !== plan) {
          throw new Error("Betalmetoden har inte bekräftats för detta konto och abonnemang");
        }
        const pmId = typeof setupIntent.payment_method === "string" ? setupIntent.payment_method : setupIntent.payment_method?.id;
        if (!pmId) throw new Error("No payment method provided");

        const existing = await stripe.subscriptions.list({ customer: customerId, status: "all", limit: 100 });
        const active = existing.data.find(s => s.status === "active" || s.status === "trialing");
        if (active) return new Response(JSON.stringify({ success: true, subscriptionId: active.id }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

        // Set default payment method on customer
        await stripe.customers.update(customerId, {
          invoice_settings: { default_payment_method: pmId },
        });

        // Claim trial spot (only claimed here, not in Phase 1)
        let trialDays: number | undefined;
        if (plan === "bas" || plan === "pro") {
          const { data: claimed, error: claimErr } = await supabaseAdmin.rpc("claim_trial_spot_for_user", { _user_id: authUser.id });
          if (claimErr) console.error("Error claiming trial spot:", claimErr);
          if (claimed) trialDays = 30;
        }

        // Create subscription
        const subscription = await stripe.subscriptions.create({
          customer: customerId,
          items: [{ price: selectedPlan.price_id, quantity: 1 }],
          default_payment_method: pmId,
          payment_behavior: "default_incomplete",
          payment_settings: { payment_method_types: ["card", "klarna"], save_default_payment_method: "on_subscription" },
          expand: ["latest_invoice.confirmation_secret"],
          ...(trialDays ? { trial_period_days: trialDays } : {}),
          metadata: { plan, freelancer_email: userEmail },
        }, { idempotencyKey: `subscription-${setupIntent.id}` });

        console.log("Subscription created (confirm step):", subscription.id, "trial:", trialDays || "none");

        const invoice = subscription.latest_invoice as unknown as { confirmation_secret?: { client_secret?: string } } | null;
        const paymentSecret = invoice?.confirmation_secret?.client_secret;
        if (subscription.status !== "active" && subscription.status !== "trialing" && !paymentSecret) {
          throw new Error("Betalningen har inte slutförts. Kontakta support innan du försöker igen.");
        }
        return new Response(JSON.stringify({
          success: true,
          requiresPayment: subscription.status !== "active" && subscription.status !== "trialing",
          clientSecret: paymentSecret,
          subscriptionId: subscription.id,
          trialDays,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      // Phase 1: Create SetupIntent for ALL plans.
      const trialEligible = (plan === "bas" || plan === "pro") && await getTrialEligibility(supabaseAdmin, authUser.id);
      // For bas/pro: trial eligible → SetupIntent collects card, subscription created in Phase 2 with trial.
      // For premium: no trial → SetupIntent collects card, subscription created in Phase 2 without trial (charged immediately).
      // Card (incl. Apple Pay / Google Pay) + Klarna; fall back to card if Klarna isn't enabled.
      const createSi = (types: string[]) => stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: types,
        usage: "off_session",
        metadata: { plan, freelancer_email: userEmail },
      });
      const setupIntent = await createSi(["card", "klarna"]).catch((e) => {
        console.warn("Klarna unavailable, falling back to card:", e?.message);
        return createSi(["card"]);
      });

      return new Response(JSON.stringify({
        clientSecret: setupIntent.client_secret,
        type: "setup",
        trialEligible,
        customerId,
        plan,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // ===== REDIRECT CHECKOUT FLOW (non-embedded, backward compatible) =====
    const origin = trustedOrigin(req);

    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }

    // Determine trial period
    let trialDays: number | undefined;
    if (plan === "bas" || plan === "pro") {
      const { data: claimed, error: claimErr } = await supabaseAdmin.rpc("claim_trial_spot_for_user", { _user_id: authUser.id });
      if (claimErr) console.error("Error claiming trial spot:", claimErr);
      if (claimed) trialDays = 30;
    }

    const sessionParams: any = {
      customer: customerId,
      customer_email: customerId ? undefined : userEmail,
      line_items: [
        {
          price: selectedPlan.price_id,
          quantity: 1,
        },
      ],
      mode: "subscription",
      locale: "sv",
      currency: "sek",
      adaptive_pricing: { enabled: false },
      branding_settings: {
        background_color: "#1C1C1E",
        button_color: "#F5F5F7",
        border_style: "rounded",
        display_name: "Frilanshem",
        font_family: "default",
      },
      success_url: `${origin}/prenumeration/tack?plan=${plan}`,
      cancel_url: `${origin}/dashboard?subscription_cancelled=true`,
      metadata: {
        plan,
        freelancer_email: userEmail,
        freelancer_name: freelancerName || "",
      },
      subscription_data: {
        metadata: { plan, freelancer_email: userEmail },
        ...(trialDays ? { trial_period_days: trialDays } : {}),
      },
    };

    const session = await stripe.checkout.sessions.create(sessionParams);

    console.log("Redirect checkout session created:", session.id);

    return new Response(JSON.stringify({ url: session.url, clientSecret: session.client_secret }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Error creating subscription:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
