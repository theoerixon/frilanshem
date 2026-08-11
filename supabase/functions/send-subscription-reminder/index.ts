import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { signUnsubscribe } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .replace(/[\r\n]/g, "");
}

interface ReminderConfig {
  type: string;
  hoursAgo: number;
  hoursWindow: number;
  subject: string;
  heading: string;
  bodyText: string;
}

const REMINDERS: ReminderConfig[] = [
  {
    type: "subscription_24h",
    hoursAgo: 24,
    hoursWindow: 25,
    subject: "Du saknar abonnemang – börja ta emot uppdrag idag! 🚀",
    heading: "Hej",
    bodyText: "Vi såg att du skapade ditt konto men inte har valt ett abonnemang ännu. Utan ett aktivt abonnemang kan du tyvärr inte ta emot uppdrag.",
  },
  {
    type: "subscription_72h",
    hoursAgo: 72,
    hoursWindow: 73,
    subject: "Sista påminnelsen – välj abonnemang och börja ta emot uppdrag ⏰",
    heading: "Hej",
    bodyText: "Det har gått tre dagar sedan du skapade ditt konto och du har fortfarande inte valt ett abonnemang. Vi vill inte att du missar möjligheten att ta emot uppdrag!",
  },
];

function buildEmailHtml(firstName: string, bodyText: string, userId: string, unsubscribeUrl: string): string {
  const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

  return `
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
              <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">Hej ${firstName}! 👋</h1>
              <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                ${bodyText}
              </p>
              <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Våra abonnemang</p>
                <table cellpadding="0" cellspacing="0" style="width: 100%; margin-top: 12px;">
                  <tr><td style="padding: 8px 0; color: #a0a0a0; font-size: 14px;"><strong style="color:#fff;">Standard</strong> – Perfekt för att komma igång, upp till 3 uppdrag/månad</td></tr>
                  <tr><td style="padding: 8px 0; color: #a0a0a0; font-size: 14px;"><strong style="color:#fff;">Pro</strong> – Fler uppdrag och utökade funktioner</td></tr>
                  <tr><td style="padding: 8px 0; color: #a0a0a0; font-size: 14px;"><strong style="color:#fff;">Premium</strong> – Obegränsat antal uppdrag och prioriterad support</td></tr>
                </table>
              </div>
              <div style="text-align: center; margin-bottom: 24px;">
                <a href="https://frilanshem.lovable.app/frilansare/logga-in?mode=plan-selection" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Välj abonnemang nu →</a>
              </div>
              <p style="color: #666666; font-size: 13px; line-height: 1.6; margin: 0; text-align: center;">
                Missa inte chansen att börja ta emot uppdrag!
              </p>
            </td></tr>
            <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
              <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
              <p style="margin: 0 0 12px; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
              <a href="${unsubscribeUrl}" style="color: #555555; font-size: 11px; text-decoration: underline;">Avregistrera dig från påminnelsemail</a>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let totalSent = 0;

    for (const reminder of REMINDERS) {
      const windowEnd = new Date(Date.now() - reminder.hoursAgo * 60 * 60 * 1000).toISOString();
      const windowStart = new Date(Date.now() - reminder.hoursWindow * 60 * 60 * 1000).toISOString();

      const { data: freelancers, error: fetchError } = await supabase
        .from("freelancer_profiles")
        .select("id, user_id, full_name, email, unsubscribed_from_reminders")
        .gte("created_at", windowStart)
        .lte("created_at", windowEnd)
        .eq("unsubscribed_from_reminders", false);

      if (fetchError) {
        console.error(`Error fetching for ${reminder.type}:`, fetchError);
        continue;
      }

      if (!freelancers || freelancers.length === 0) {
        console.log(`No freelancers in ${reminder.type} window.`);
        continue;
      }

      for (const freelancer of freelancers) {
        // Check active subscription
        const { data: sub } = await supabase
          .from("freelancer_subscriptions")
          .select("id")
          .eq("freelancer_id", freelancer.id)
          .eq("status", "active")
          .maybeSingle();

        if (sub) continue;

        // Check if already sent
        const { data: existing } = await supabase
          .from("email_reminders")
          .select("id")
          .eq("user_id", freelancer.user_id)
          .eq("reminder_type", reminder.type)
          .maybeSingle();

        if (existing) continue;

        const safeName = escapeHtml(freelancer.full_name.slice(0, 100));
        const firstName = safeName.split(" ")[0];
        const unsubscribeExpiry = Date.now() + 1000 * 60 * 60 * 24 * 60; // 60 days
        const unsubscribeSig = await signUnsubscribe(freelancer.user_id, unsubscribeExpiry);
        const unsubscribeUrl = `https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/unsubscribe-reminders?uid=${freelancer.user_id}&exp=${unsubscribeExpiry}&sig=${unsubscribeSig}`;
        const emailHtml = buildEmailHtml(firstName, reminder.bodyText, freelancer.user_id, unsubscribeUrl);

        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "Frilanshem <noreply@frilanshem.se>",
            to: [freelancer.email],
            subject: reminder.subject,
            html: emailHtml,
          }),
        });

        if (!res.ok) {
          console.error(`Failed ${reminder.type} to ${freelancer.email}:`, await res.text());
          continue;
        }

        await supabase.from("email_reminders").insert({
          user_id: freelancer.user_id,
          reminder_type: reminder.type,
        });

        totalSent++;
        console.log(`${reminder.type} sent to ${freelancer.email}`);
      }
    }

    return new Response(JSON.stringify({ sent: totalSent }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-subscription-reminder:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
