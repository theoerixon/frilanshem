import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function generateToken(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let result = "";
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function buildExpirationEmail(assignment: any): string {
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
              <p style="color: #ffffff; font-size: 16px; font-weight: 700; margin: 0 0 4px;">Frilanshem</p>
              <p style="color: #888888; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0;">Din väg till rätt frilansare</p>
            </td></tr>
            <tr><td style="background: #0a0a0a; padding: 40px 32px;">
              <h1 style="font-size: 22px; color: #ffffff; margin: 0 0 16px; font-weight: 700;">Ditt uppdrag har avslutats</h1>
              <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 20px;">
                Uppdraget <strong style="color: #ffffff;">"${escapeHtml(assignment.title)}"</strong> har tagits bort eftersom ingen bekräftelse mottogs inom tidsfristen.
              </p>
              <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                Om du fortfarande söker hjälp kan du alltid skapa ett nytt uppdrag via vår hemsida.
              </p>
              <div style="text-align: center;">
                <a href="https://frilanshem.lovable.app" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Skapa nytt uppdrag →</a>
              </div>
            </td></tr>
            <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
              <p style="margin: 0; color: #666666; font-size: 12px;">© Frilanshem</p>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

function buildWarningEmail(assignment: any, confirmUrl: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000000; padding: 40px 16px;">
        <tr><td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="max-width: 560px; width: 100%;">

            <!-- Header -->
            <tr><td style="background: linear-gradient(180deg, #0a0a0a 0%, #000000 100%); border-radius: 16px 16px 0 0; padding: 48px 32px 32px; text-align: center; border-bottom: 1px solid #1a1a1a;">
              <img src="${logoUrl}" alt="Frilanshem" style="height: 52px; margin-bottom: 16px;" />
              <p style="color: #ffffff; font-size: 18px; font-weight: 700; margin: 0 0 4px;">Frilanshem</p>
              <p style="color: #888888; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0;">Din väg till rätt frilansare</p>
            </td></tr>

            <!-- Body -->
            <tr><td style="background: #0a0a0a; padding: 44px 32px;">
              <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">Ditt uppdrag går snart ut</h1>
              <p style="color: #666666; font-size: 13px; margin: 0 0 28px; letter-spacing: 0.5px;">Förläng med ett klick — 30 dagar till</p>

              <!-- Assignment card -->
              <div style="background: linear-gradient(135deg, #111111, #0d0d0d); border: 1px solid #1e1e1e; border-radius: 14px; padding: 28px; margin-bottom: 28px;">
                <p style="margin: 0 0 6px; color: #555555; font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">Uppdrag</p>
                <p style="margin: 0 0 16px; color: #ffffff; font-size: 18px; font-weight: 700; line-height: 1.4;">"${escapeHtml(assignment.title)}"</p>
                <div style="display: inline-block; background: #1a1000; border: 1px solid #332800; border-radius: 8px; padding: 8px 14px;">
                  <p style="margin: 0; color: #ffaa00; font-size: 13px; font-weight: 600;">⏱ Går ut om 3 dagar</p>
                </div>
              </div>

              <p style="color: #a0a0a0; font-size: 15px; line-height: 1.8; margin: 0 0 32px;">
                Ditt uppdrag har varit aktivt i 30 dagar. Bekräfta att du fortfarande söker en frilansare så förlänger vi annonsen med <strong style="color: #ffffff;">ytterligare 30 dagar</strong> kostnadsfritt.
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin-bottom: 12px;">
                <a href="${confirmUrl}" style="display: inline-block; background: linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%); color: #000000; padding: 16px 40px; border-radius: 12px; text-decoration: none; font-weight: 800; font-size: 15px; letter-spacing: 0.3px; box-shadow: 0 4px 20px rgba(255,255,255,0.1);">Ja, förläng mitt uppdrag →</a>
              </div>

              <p style="color: #555555; font-size: 12px; text-align: center; margin: 16px 0 0; line-height: 1.6;">
                Om du redan har hittat en frilansare kan du ignorera detta mejl.<br/>
                Uppdraget tas bort automatiskt om 3 dagar.
              </p>
            </td></tr>

            <!-- Footer -->
            <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 28px 32px; text-align: center; border-top: 1px solid #1a1a1a;">
              <p style="margin: 0 0 4px; color: #ffffff; font-size: 13px; font-weight: 600;">Frilanshem</p>
              <p style="margin: 0; color: #444444; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
            </td></tr>

          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const now = new Date();

    // 1. Expire assignments where confirmation was sent 3 days ago but not confirmed
    const expireCutoff = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();

    const { data: toExpire, error: expireQueryError } = await supabase
      .from("assignments")
      .select("id, title, contact_email, company_name")
      .eq("status", "pending")
      .not("confirmation_sent_at", "is", null)
      .is("confirmed_at", null)
      .lte("confirmation_sent_at", expireCutoff);

    if (expireQueryError) {
      console.error("Error querying expiring assignments:", expireQueryError);
    }

    if (toExpire && toExpire.length > 0) {
      console.log(`Expiring ${toExpire.length} unconfirmed assignments`);

      const expireIds = toExpire.map((a: any) => a.id);
      const { error: expireError } = await supabase
        .from("assignments")
        .update({ status: "expired" })
        .in("id", expireIds);

      if (expireError) {
        console.error("Error expiring assignments:", expireError);
      }

      for (const assignment of toExpire) {
        if (RESEND_API_KEY && assignment.contact_email) {
          try {
            await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${RESEND_API_KEY}`,
              },
              body: JSON.stringify({
                from: "Frilanshem <noreply@frilanshem.se>",
                to: [assignment.contact_email],
                subject: `Ditt uppdrag "${escapeHtml(assignment.title.slice(0, 50))}" har avslutats`,
                html: buildExpirationEmail(assignment),
              }),
            });
          } catch (e) {
            console.error("Email error for expired assignment:", e);
          }
        }
      }
    }

    // 2. Send warning emails for assignments expiring within 3 days that haven't been notified
    const warningWindow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString();

    const { data: toNotify, error: notifyQueryError } = await supabase
      .from("assignments")
      .select("id, title, contact_email, company_name, expires_at")
      .eq("status", "pending")
      .is("confirmation_sent_at", null)
      .is("confirmed_at", null)
      .lte("expires_at", warningWindow);

    if (notifyQueryError) {
      console.error("Error querying assignments to notify:", notifyQueryError);
    }

    let sentCount = 0;

    if (toNotify && toNotify.length > 0) {
      console.log(`Sending warning emails for ${toNotify.length} expiring assignments`);

      for (const assignment of toNotify) {
        const token = generateToken();

        const { error: updateError } = await supabase
          .from("assignments")
          .update({
            confirmation_token: token,
            confirmation_sent_at: now.toISOString(),
          })
          .eq("id", assignment.id);

        if (updateError) {
          console.error("Error updating assignment:", updateError);
          continue;
        }

        if (RESEND_API_KEY && assignment.contact_email) {
          const confirmUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/confirm-assignment?token=${token}`;

          try {
            await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${RESEND_API_KEY}`,
              },
              body: JSON.stringify({
                from: "Frilanshem <noreply@frilanshem.se>",
                to: [assignment.contact_email],
                subject: `Ditt uppdrag "${escapeHtml(assignment.title.slice(0, 50))}" går ut om 3 dagar`,
                html: buildWarningEmail(assignment, confirmUrl),
              }),
            });
            sentCount++;
          } catch (e) {
            console.error("Email error:", e);
          }
        }
      }
    }

    const expiredCount = toExpire?.length || 0;
    console.log(`Done. Expired: ${expiredCount}, Warning emails sent: ${sentCount}`);

    return new Response(
      JSON.stringify({ expired: expiredCount, warningsSent: sentCount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in check-expiring-assignments:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
