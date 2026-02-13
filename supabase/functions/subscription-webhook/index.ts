import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const PRODUCTS = {
  "prod_TsTrtu0z6HcHjg": "bas",
  "prod_TxL1jTOt0YOLo6": "pro",
  "prod_TsTrfo3exPZuxi": "premium",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SUBSCRIPTION-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
    apiVersion: "2025-08-27.basil",
  });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

  try {
    const signature = req.headers.get("stripe-signature");
    const webhookSecret = Deno.env.get("STRIPE_SUBSCRIPTION_WEBHOOK_SECRET");
    
    if (!signature || !webhookSecret) {
      logStep("Missing signature or webhook secret");
      return new Response(JSON.stringify({ error: "Missing signature" }), { 
        status: 400, 
        headers: corsHeaders 
      });
    }

    const body = await req.text();
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      const errMessage = err instanceof Error ? err.message : String(err);
      logStep("Webhook signature verification failed", { error: errMessage });
      return new Response(JSON.stringify({ error: "Invalid signature" }), { 
        status: 400, 
        headers: corsHeaders 
      });
    }

    logStep("Processing event", { type: event.type, id: event.id });

    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
        const email = customer.email;

        if (!email) {
          logStep("No email found for customer", { customerId });
          break;
        }

        const productId = subscription.items.data[0].price.product as string;
        const plan = PRODUCTS[productId as keyof typeof PRODUCTS] || "bas";

        // Find or create freelancer profile
        const { data: profile } = await supabase
          .from("freelancer_profiles")
          .select("id")
          .eq("email", email)
          .maybeSingle();

        if (profile) {
          await supabase.from("freelancer_subscriptions").upsert({
            freelancer_id: profile.id,
            plan: plan as "bas" | "pro" | "premium",
            stripe_customer_id: customerId,
            stripe_subscription_id: subscription.id,
            status: subscription.status === "active" ? "active" : "inactive",
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          }, { onConflict: "freelancer_id" });

          logStep("Subscription record updated", { freelancerId: profile.id, plan });

          // Send welcome email for new subscriptions
          if (event.type === "customer.subscription.created") {
            await resend.emails.send({
              from: "Frilanshem <noreply@frilanshem.se>",
              to: [email],
              subject: "Välkommen till Frilanshem! 🎉",
              html: `
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0c; color: #ffffff; padding: 40px;">
                  <h1 style="font-size: 28px; margin-bottom: 20px;">Välkommen till Frilanshem!</h1>
                  <p style="font-size: 16px; line-height: 1.6; color: #a0a0a0;">
                    Tack för att du valt att bli en del av Frilanshem. Du har nu tillgång till vår plattform och kan börja ta emot uppdrag.
                  </p>
                  <p style="font-size: 16px; line-height: 1.6; color: #a0a0a0;">
                    <strong style="color: #ffffff;">Din plan:</strong> ${plan === "premium" ? "Premium" : plan === "pro" ? "Pro" : "Standard"}
                  </p>
                  <p style="font-size: 16px; line-height: 1.6; color: #a0a0a0;">
                    Vi ser fram emot att hjälpa dig att växa och hitta spännande uppdrag. Om du har några frågor, tveka inte att kontakta oss.
                  </p>
                  <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #333;">
                    <p style="font-size: 14px; color: #666;">
                      Följ oss på sociala medier för tips och uppdateringar!
                    </p>
                    <p style="font-size: 14px; color: #666;">
                      Med vänliga hälsningar,<br/>
                      <strong style="color: #a0a0a0;">Teamet på Frilanshem</strong>
                    </p>
                    <p style="font-size: 12px; color: #444; margin-top: 20px;">
                      Kontakt: info@frilanshem.se
                    </p>
                  </div>
                </div>
              `,
            });
            logStep("Welcome email sent", { email });
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
        const email = customer.email;

        if (email) {
          const { data: profile } = await supabase
            .from("freelancer_profiles")
            .select("id")
            .eq("email", email)
            .maybeSingle();

          if (profile) {
            await supabase
              .from("freelancer_subscriptions")
              .update({ 
                status: "cancelled",
                updated_at: new Date().toISOString(),
              })
              .eq("freelancer_id", profile.id);

            logStep("Subscription cancelled", { freelancerId: profile.id });
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;
        const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
        const email = customer.email;

        if (email) {
          await resend.emails.send({
            from: "Frilanshem <noreply@frilanshem.se>",
            to: [email],
            subject: "Betalning misslyckades - Frilanshem",
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0c; color: #ffffff; padding: 40px;">
                <h1 style="font-size: 28px; margin-bottom: 20px;">Betalning misslyckades</h1>
                <p style="font-size: 16px; line-height: 1.6; color: #a0a0a0;">
                  Vi kunde tyvärr inte genomföra betalningen för ditt Frilanshem-abonnemang. 
                  Vänligen uppdatera din betalningsmetod för att fortsätta använda tjänsten.
                </p>
                <p style="font-size: 14px; color: #666; margin-top: 20px;">
                  Kontakt: info@frilanshem.se
                </p>
              </div>
            `,
          });
          logStep("Payment failed email sent", { email });
        }
        break;
      }
    }

    return new Response(JSON.stringify({ received: true }), {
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
