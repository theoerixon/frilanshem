import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { Resend } from "https://esm.sh/resend@4.0.0";
import { premiumEmail } from "../_shared/premium-email.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user?.email) throw new Error("Not authenticated");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: userData.user.email, limit: 1 });

    if (customers.data.length === 0) {
      throw new Error("No Stripe customer found");
    }

    const customerId = customers.data[0].id;

    // Find the subscription that is set to cancel at period end
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 10,
    });

    const cancelingSub = subscriptions.data.find(
      (s) => (s.status === "active" || s.status === "trialing") && s.cancel_at_period_end
    );

    if (!cancelingSub) {
      throw new Error("No subscription pending cancellation found");
    }

    // Reactivate by removing cancel_at_period_end
    await stripe.subscriptions.update(cancelingSub.id, {
      cancel_at_period_end: false,
    });

    console.log(`[REACTIVATE-SUBSCRIPTION] Reactivated subscription ${cancelingSub.id}`);

    try {
      const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
      await resend.emails.send({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [userData.user.email],
        subject: "Välkommen tillbaka – Frilanshem",
        html: premiumEmail(
          "Kul att du är tillbaka",
          "Ditt abonnemang är återaktiverat och fortsätter precis som vanligt.",
          `
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">
            Uppsägningen är hävd. Du behåller din plan, dina uppdrag och alla funktioner utan avbrott.
          </p>
          <div style="text-align: center; margin-bottom: 28px;">
            <a href="https://frilanshem.se/dashboard" style="display: inline-block; background: #1c1c1e; color: #ffffff; border: 1.5px solid #ffffff; padding: 14px 36px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Gå till din dashboard →</a>
          </div>
          <p style="color: #666666; font-size: 12px; line-height: 1.6; margin: 0; text-align: center;">
            Frågor? Kontakta
            <a href="mailto:support@frilanshem.se" style="color: #ffffff; text-decoration: none; font-weight: 600;">support@frilanshem.se</a>
          </p>
          `
        ),
      });
    } catch (e) {
      console.error("[REACTIVATE-SUBSCRIPTION] Welcome-back email failed:", e instanceof Error ? e.message : String(e));
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[REACTIVATE-SUBSCRIPTION] Error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
