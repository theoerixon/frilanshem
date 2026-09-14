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
        let pmId = paymentMethodId;

        // If setupIntentId provided (3DS redirect case), retrieve payment method
        if (!pmId && setupIntentId) {
          const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);
          pmId = setupIntent.payment_method as string;
        }

        if (!pmId) throw new Error("No payment method provided");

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
          ...(trialDays ? { trial_period_days: trialDays } : {}),
          metadata: { plan, freelancer_email: userEmail },
        });

        console.log("Subscription created (confirm step):", subscription.id, "trial:", trialDays || "none");

        return new Response(JSON.stringify({
          success: true,
          subscriptionId: subscription.id,
          trialDays,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      // Phase 1: Create SetupIntent (trial-eligible) or Subscription+PaymentIntent (non-trial)
      // For bas/pro: use SetupIntent (collect payment method, create subscription in Phase 2)
      // For premium: use Subscription+PaymentIntent (direct payment)
      const useSetupFlow = plan === "bas" || plan === "pro";

      if (useSetupFlow) {
        // SetupIntent flow — collect card now, create subscription after confirmation
        const setupIntent = await stripe.setupIntents.create({
          customer: customerId,
          payment_method_types: ["card"],
          metadata: { plan, freelancer_email: userEmail },
        });

        return new Response(JSON.stringify({
          clientSecret: setupIntent.client_secret,
          type: "setup",
          customerId,
          plan,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      } else {
        // PaymentIntent flow — create subscription and confirm payment immediately
        // Check if customer already has an active subscription
        const existingSubs = await stripe.subscriptions.list({
          customer: customerId,
          status: "active",
          limit: 1,
        });
        if (existingSubs.data.length > 0) {
          return new Response(JSON.stringify({
            error: "Du har redan en aktiv prenumeration.",
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
          });
        }

        const subscription = await stripe.subscriptions.create({
          customer: customerId,
          items: [{ price: selectedPlan.price_id, quantity: 1 }],
          payment_behavior: "allow_incomplete",
          metadata: { plan, freelancer_email: userEmail },
        });

        // Retrieve the latest invoice with payment_intent expanded
        const invoiceId = typeof subscription.latest_invoice === "string"
          ? subscription.latest_invoice
          : subscription.latest_invoice?.id;

        let paymentIntentClientSecret: string | null = null;

        if (invoiceId) {
          const invoice = await stripe.invoices.retrieve(invoiceId, {
            expand: ["payment_intent"],
          });
          const pi = invoice.payment_intent;
          if (pi && typeof pi === "object" && pi.client_secret) {
            paymentIntentClientSecret = pi.client_secret;
          }
        }

        if (!paymentIntentClientSecret) {
          // Fallback: create a PaymentIntent directly for the invoice
          if (invoiceId) {
            const invoice = await stripe.invoices.retrieve(invoiceId);
            const pi = await stripe.paymentIntents.create({
              amount: invoice.amount_due,
              currency: invoice.currency,
              customer: customerId,
              metadata: { plan, freelancer_email: userEmail, invoice_id: invoiceId },
            });
            paymentIntentClientSecret = pi.client_secret;
          }
        }

        if (!paymentIntentClientSecret) throw new Error("No payment intent created");

        return new Response(JSON.stringify({
          clientSecret: paymentIntentClientSecret,
          type: "payment",
          subscriptionId: subscription.id,
          plan,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }

    // ===== REDIRECT CHECKOUT FLOW (non-embedded, backward compatible) =====
    const origin = req.headers.get("origin") || "https://frilanshem.lovable.app";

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
