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

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

function emailShell(inner: string): string {
  return `
    <!DOCTYPE html>
    <html lang="sv">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta name="color-scheme" content="light only">
      <meta name="supported-color-schemes" content="light only">
    </head>
    <body style="margin: 0; padding: 0; background-color: #ffffff; font-family: ${FONT_STACK};">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f7; padding: 32px 16px;">
        <tr><td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="max-width: 560px; width: 100%; background: #ffffff; border: 1px solid #e5e5ea; border-radius: 18px; overflow: hidden;">

            <!-- Header -->
            <tr><td style="background: #0f0f10; padding: 36px 32px 28px; text-align: center;">
              <img src="${logoUrl}" alt="Frilanshem" width="48" style="height: 48px; margin-bottom: 14px;" />
              <p style="color: #ffffff; font-size: 17px; font-weight: 700; margin: 0 0 4px;">Frilanshem</p>
              <p style="color: #9a9a9f; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0;">Din väg till rätt frilansare</p>
            </td></tr>

            ${inner}

            <!-- Footer -->
            <tr><td style="background: #ffffff; padding: 26px 32px; text-align: center; border-top: 1px solid #ececf0;">
              <p style="margin: 0 0 4px; color: #0f0f10; font-size: 13px; font-weight: 600;">Frilanshem</p>
              <p style="margin: 0; color: #9a9a9f; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
            </td></tr>

          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

function buildExpirationEmail(assignment: any): string {
  return emailShell(`
    <tr><td style="background: #ffffff; padding: 40px 32px;">
      <h1 style="font-size: 23px; color: #0f0f10; margin: 0 0 16px; font-weight: 700; line-height: 1.3;">Ditt uppdrag har avslutats</h1>
      <p style="color: #4a4a4f; font-size: 15px; line-height: 1.7; margin: 0 0 18px;">
        Uppdraget <strong style="color: #0f0f10;">"${escapeHtml(assignment.title)}"</strong> har tagits bort eftersom ingen bekräftelse mottogs inom tidsfristen.
      </p>
      <p style="color: #4a4a4f; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
        Om du fortfarande söker hjälp kan du alltid skapa ett nytt uppdrag via vår hemsida.
      </p>
      <div style="text-align: center;">
        <a href="https://frilanshem.se" style="display: inline-block; background: #0f0f10; color: #ffffff; padding: 15px 34px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 15px;">Skapa nytt uppdrag →</a>
      </div>
    </td></tr>
  `);
}

function buildWarningEmail(assignment: any, confirmUrl: string): string {
  return emailShell(`
    <tr><td style="background: #ffffff; padding: 40px 32px;">
      <h1 style="font-size: 23px; color: #0f0f10; margin: 0 0 8px; font-weight: 700; line-height: 1.3;">Ditt uppdrag går snart ut</h1>
      <p style="color: #8a8a8f; font-size: 13px; margin: 0 0 26px; letter-spacing: 0.3px;">Förläng med ett klick — 30 dagar till</p>

      <!-- Assignment card -->
      <table width="100%" cellpadding="0" cellspacing="0" style="background: #f5f5f7; border: 1px solid #e5e5ea; border-radius: 14px; margin-bottom: 26px;">
        <tr><td style="padding: 24px 24px 22px;">
          <p style="margin: 0 0 6px; color: #8a8a8f; font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">Uppdrag</p>
          <p style="margin: 0 0 16px; color: #0f0f10; font-size: 18px; font-weight: 700; line-height: 1.4;">"${escapeHtml(assignment.title)}"</p>
          <span style="display: inline-block; background: #fff6e5; border: 1px solid #f2d9a8; border-radius: 8px; padding: 7px 13px; color: #8a5a00; font-size: 13px; font-weight: 600;">Går ut om 3 dagar</span>
        </td></tr>
      </table>

      <p style="color: #4a4a4f; font-size: 15px; line-height: 1.75; margin: 0 0 30px;">
        Ditt uppdrag har varit aktivt i 30 dagar. Bekräfta att du fortfarande söker en frilansare så förlänger vi annonsen med <strong style="color: #0f0f10;">ytterligare 30 dagar</strong> kostnadsfritt.
      </p>

      <div style="text-align: center; margin-bottom: 12px;">
        <a href="${confirmUrl}" style="display: inline-block; background: #0f0f10; color: #ffffff; padding: 16px 38px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 15px;">Ja, förläng mitt uppdrag →</a>
      </div>

      <p style="color: #8a8a8f; font-size: 12px; text-align: center; margin: 16px 0 0; line-height: 1.6;">
        Om du redan har hittat en frilansare kan du ignorera detta mejl.<br/>
        Uppdraget tas bort automatiskt om 3 dagar.
      </p>
    </td></tr>
  `);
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
