import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const PRODUCTS = {
  "prod_TySOrdOtI6mpGN": "bas",
  "prod_TySPW7625PPM2Q": "pro",
  "prod_TySRYatqXgVa4E": "premium",
};

const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SUBSCRIPTION-WEBHOOK] ${step}${detailsStr}`);
};

const darkEmailWrapper = (title: string, subtitle: string, bodyContent: string) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000000; padding: 40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width: 560px; width: 100%;">
        <tr><td style="background: #000000; border-radius: 16px 16px 0 0; padding: 40px 32px; text-align: center; border-bottom: 1px solid #222;">
          <img src="${logoUrl}" alt="Frilanshem" style="height: 48px; margin-bottom: 12px;" />
          <p style="color: #ffffff; font-size: 16px; font-weight: 700; margin: 0 0 8px;">Frilanshem</p>
          <p style="color: #999999; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; margin: 0; font-weight: 500;">Din väg till rätt frilansare</p>
        </td></tr>
        <tr><td style="background: #0a0a0a; padding: 40px 32px;">
          <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">${title}</h1>
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">${subtitle}</p>
          ${bodyContent}
        </td></tr>
        <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
          <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
          <p style="margin: 0; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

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
          const periodStart = subscription.current_period_start;
          const periodEnd = subscription.current_period_end;
          logStep("Raw period values from Stripe", { periodStart, periodEnd, typeStart: typeof periodStart, typeEnd: typeof periodEnd });

          let periodStartISO: string | null = null;
          let periodEndISO: string | null = null;

          try {
            if (typeof periodStart === 'number') {
              periodStartISO = new Date(periodStart * 1000).toISOString();
            } else if (periodStart) {
              periodStartISO = new Date(String(periodStart)).toISOString();
            }
          } catch (e) {
            logStep("Warning: Could not parse period_start", { periodStart });
          }

          try {
            if (typeof periodEnd === 'number') {
              periodEndISO = new Date(periodEnd * 1000).toISOString();
            } else if (periodEnd) {
              periodEndISO = new Date(String(periodEnd)).toISOString();
            }
          } catch (e) {
            logStep("Warning: Could not parse period_end", { periodEnd });
          }

          const isAccessible = subscription.status === "active" || subscription.status === "trialing";
          const upsertData: Record<string, unknown> = {
            freelancer_id: profile.id,
            plan: plan as "bas" | "pro" | "premium",
            stripe_customer_id: customerId,
            stripe_subscription_id: subscription.id,
            status: isAccessible ? "active" : "cancelled",
            updated_at: new Date().toISOString(),
          };
          if (periodStartISO) upsertData.current_period_start = periodStartISO;
          if (periodEndISO) upsertData.current_period_end = periodEndISO;

          await supabase.from("freelancer_subscriptions").upsert(upsertData, { onConflict: "freelancer_id" });

          logStep("Subscription record updated", { freelancerId: profile.id, plan });

          // Send welcome email for new subscriptions
          if (event.type === "customer.subscription.created") {
            const planLabel = plan === "premium" ? "Premium" : plan === "pro" ? "Pro" : "Standard";
            const isPriorityPlan = plan === "pro" || plan === "premium";

            const prioritySupportBlock = isPriorityPlan ? `
                <div style="background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%); border: 1px solid #C9A84C; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <div style="display: flex; align-items: center; margin-bottom: 12px;">
                    <span style="font-size: 18px; margin-right: 8px;">⭐</span>
                    <p style="margin: 0; color: #C9A84C; font-size: 13px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 700;">Prioriterad support ingår</p>
                  </div>
                  <p style="color: #a0a0a0; font-size: 14px; line-height: 1.7; margin: 0 0 16px;">
                    Som ${planLabel}-medlem har du tillgång till vår prioriterade support. Kontakta oss direkt för snabbare hjälp:
                  </p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr><td style="padding: 6px 0;">
                      <a href="mailto:theoerixon@frilanshem.se" style="color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none;">📧 theoerixon@frilanshem.se</a>
                    </td></tr>
                    <tr><td style="padding: 6px 0;">
                      <a href="mailto:jonasenglund@frilanshem.se" style="color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none;">📧 jonasenglund@frilanshem.se</a>
                    </td></tr>
                  </table>
                </div>
            ` : '';

            await resend.emails.send({
              from: "Frilanshem <noreply@frilanshem.se>",
              to: [email],
              subject: `Välkommen till Frilanshem – ${planLabel}-abonnemanget är aktiverat! 🎉`,
              html: darkEmailWrapper(
                `Välkommen till Frilanshem! 🎉`,
                `Vad kul att du har valt Frilanshem som din plattform – vi är glada att ha dig ombord!`,
                `
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Ditt abonnemang</p>
                  <p style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700;">${planLabel}</p>
                </div>

                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <p style="margin: 0 0 12px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Så fungerar din dashboard</p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr><td style="padding: 10px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6; border-bottom: 1px solid #222;">
                      <strong style="color: #ffffff;">📋 Uppdrag</strong><br/>Se tillgängliga uppdrag som matchar dina kategorier och acceptera dem direkt i dashboarden.
                    </td></tr>
                    <tr><td style="padding: 10px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6; border-bottom: 1px solid #222;">
                      <strong style="color: #ffffff;">💬 Kundkontakt</strong><br/>Kommunicera med kunder via vår inbyggda chatt för att diskutera uppdragsdetaljer och priser.
                    </td></tr>
                    <tr><td style="padding: 10px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6; border-bottom: 1px solid #222;">
                      <strong style="color: #ffffff;">👤 Profil</strong><br/>Komplettera din profil med bio, profilbild och portfolio för att göra ett starkt intryck på potentiella kunder.
                    </td></tr>
                    <tr><td style="padding: 10px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6;">
                      <strong style="color: #ffffff;">📊 Prenumeration</strong><br/>Hantera ditt abonnemang, se användningsstatistik och uppgradera din plan när du behöver.
                    </td></tr>
                  </table>
                </div>

                ${prioritySupportBlock}

                <div style="text-align: center; margin-bottom: 28px;">
                  <a href="https://frilanshem.lovable.app/dashboard" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 36px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Gå till din dashboard →</a>
                </div>

                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 16px; text-align: center;">
                  <p style="color: #a0a0a0; font-size: 14px; line-height: 1.7; margin: 0;">
                    Har du frågor? Kontakta oss på
                    <a href="mailto:support@frilanshem.se" style="color: #ffffff; font-weight: 600; text-decoration: none;">support@frilanshem.se</a>
                    eller chatta direkt med vår AI-assistent på
                    <a href="https://frilanshem.lovable.app" style="color: #ffffff; font-weight: 600; text-decoration: none;">frilanshem.lovable.app</a> 💬
                  </p>
                </div>
                `
              ),
            });
            logStep("Welcome email sent", { email, plan: planLabel });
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

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;
        const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
        const email = customer.email;

        if (email && invoice.lines?.data?.length > 0) {
          const lineItem = invoice.lines.data[0];
          const productId = lineItem.price?.product as string;
          const plan = PRODUCTS[productId as keyof typeof PRODUCTS] || "bas";
          const planLabel = plan === "premium" ? "Premium" : plan === "pro" ? "Pro" : "Standard";
          const amountPaid = (invoice.amount_paid / 100).toFixed(2).replace(".", ",");
          const currency = (invoice.currency || "sek").toUpperCase();
          const invoiceDate = new Date((invoice.created || 0) * 1000);
          const formattedDate = invoiceDate.toLocaleDateString("sv-SE", { year: "numeric", month: "long", day: "numeric" });
          const periodEnd = lineItem.period?.end ? new Date(lineItem.period.end * 1000).toLocaleDateString("sv-SE", { year: "numeric", month: "long", day: "numeric" }) : null;
          const invoiceNumber = invoice.number || invoice.id;

          await resend.emails.send({
            from: "Frilanshem <noreply@frilanshem.se>",
            to: [email],
            subject: `Kvitto – ${planLabel}-abonnemanget | Frilanshem`,
            html: darkEmailWrapper(
              "Kvitto",
              `Tack för din betalning! Här är ditt kvitto för ${planLabel}-abonnemanget.`,
              `
              <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                <table cellpadding="0" cellspacing="0" style="width: 100%;">
                  <tr>
                    <td style="padding: 10px 0; color: #888888; font-size: 13px; border-bottom: 1px solid #222;">Kvittonummer</td>
                    <td style="padding: 10px 0; color: #ffffff; font-size: 13px; text-align: right; border-bottom: 1px solid #222; font-family: 'SF Mono', monospace;">${invoiceNumber}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #888888; font-size: 13px; border-bottom: 1px solid #222;">Datum</td>
                    <td style="padding: 10px 0; color: #ffffff; font-size: 13px; text-align: right; border-bottom: 1px solid #222;">${formattedDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0; color: #888888; font-size: 13px; border-bottom: 1px solid #222;">Produkt</td>
                    <td style="padding: 10px 0; color: #ffffff; font-size: 13px; text-align: right; border-bottom: 1px solid #222; font-weight: 600;">${planLabel}-abonnemang</td>
                  </tr>
                  ${periodEnd ? `<tr>
                    <td style="padding: 10px 0; color: #888888; font-size: 13px; border-bottom: 1px solid #222;">Nästa fakturadatum</td>
                    <td style="padding: 10px 0; color: #ffffff; font-size: 13px; text-align: right; border-bottom: 1px solid #222;">${periodEnd}</td>
                  </tr>` : ""}
                </table>
              </div>

              <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px;">
                <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Betalt belopp</p>
                <p style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 800;">${amountPaid} ${currency}</p>
              </div>

              <div style="text-align: center; margin-bottom: 24px;">
                <a href="https://frilanshem.lovable.app/dashboard" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 36px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Gå till din dashboard →</a>
              </div>

              <p style="color: #666666; font-size: 12px; line-height: 1.6; margin: 0; text-align: center;">
                Om du har frågor om denna betalning, kontakta oss på
                <a href="mailto:support@frilanshem.se" style="color: #ffffff; text-decoration: none; font-weight: 600;">support@frilanshem.se</a>
              </p>
              `
            ),
          });
          logStep("Receipt email sent", { email, plan: planLabel, amount: amountPaid });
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
            subject: "Betalning misslyckades – Frilanshem",
            html: darkEmailWrapper(
              "Betalning misslyckades",
              "Vi kunde tyvärr inte genomföra betalningen för ditt Frilanshem-abonnemang.",
              `
              <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 16px;">
                Vänligen uppdatera din betalningsmetod för att fortsätta använda tjänsten. Kontakta oss på
                <a href="mailto:support@frilanshem.se" style="color: #ffffff; font-weight: 600; text-decoration: none;">support@frilanshem.se</a> om du behöver hjälp.
              </p>
              `
            ),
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
