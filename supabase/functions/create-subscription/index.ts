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
    const { plan, freelancerName, embedded } = await req.json();

    if (!plan || !PLANS[plan as keyof typeof PLANS]) {
      throw new Error("Invalid plan selected");
    }

    const selectedPlan = PLANS[plan as keyof typeof PLANS];
    
    // Require an authenticated user – the email is always taken from the JWT
    // so nobody can start a subscription (or burn a trial spot) for someone else.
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

    // Check if customer already exists in Stripe
    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }

    // Determine trial period - only if spots remain (bas/pro only)
    let trialDays: number | undefined;
    if (plan === "bas" || plan === "pro") {
      const { data: claimed, error: claimErr } = await supabaseAdmin.rpc("claim_trial_spot_for_user", { _user_id: authUser.id });
      if (claimErr) {
        console.error("Error claiming trial spot:", claimErr);
      }
      if (claimed) {
        trialDays = 30;
        console.log("Trial spot claimed successfully");
      } else {
        console.log("No trial spots remaining, proceeding without trial");
      }
    }

    const origin = req.headers.get("origin") || "https://frilanshem.lovable.app";

    // Create checkout session for subscription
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
      // Svensk kassa och svenska kronor
      locale: "sv",
      currency: "sek",
      // Alltid SEK – ingen automatisk valutaomräkning
      adaptive_pricing: { enabled: false },
      // Checkout speglar Frilanshems mörka, monokroma gränssnitt.
      branding_settings: {
        background_color: "#1C1C1E",
        button_color: "#F5F5F7",
        border_style: "rounded",
        display_name: "Frilanshem",
        font_family: "default",
      },
      // Inbäddad checkout körs direkt på Frilanshem, annars klassisk redirect
      ...(embedded
        ? {
            ui_mode: "embedded_page",
            return_url: `${origin}/prenumeration/tack?plan=${plan}&session_id={CHECKOUT_SESSION_ID}`,
          }
        : {
            success_url: `${origin}/prenumeration/tack?plan=${plan}`,
            cancel_url: `${origin}/dashboard?subscription_cancelled=true`,
          }),
      metadata: {
        plan,
        freelancer_email: userEmail,
        freelancer_name: freelancerName || "",
      },
      subscription_data: {
        metadata: {
          plan,
          freelancer_email: userEmail,
        },
        ...(trialDays ? { trial_period_days: trialDays } : {}),
      },
    };

    const session = await stripe.checkout.sessions.create(sessionParams);

    console.log("Subscription checkout session created:", session.id);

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
