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

    // 1. Expire assignments where confirmation was sent 24h+ ago but not confirmed
    const expireCutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    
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

      // Send expiration notification emails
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
                html: `
                  <!DOCTYPE html>
                  <html>
                  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
                  <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000000; padding: 40px 16px;">
                      <tr><td align="center">
                        <table width="560" cellpadding="0" cellspacing="0" style="max-width: 560px; width: 100%;">
                          <tr><td style="background: #000000; border-radius: 16px 16px 0 0; padding: 40px 32px; text-align: center; border-bottom: 1px solid #222;">
                            <img src="${logoUrl}" alt="Frilanshem" style="height: 48px; margin-bottom: 12px;" />
                            <p style="color: #ffffff; font-size: 16px; font-weight: 700; margin: 0;">Frilanshem</p>
                          </td></tr>
                          <tr><td style="background: #0a0a0a; padding: 40px 32px;">
                            <h1 style="font-size: 22px; color: #ffffff; margin: 0 0 16px; font-weight: 700;">Ditt uppdrag har avslutats</h1>
                            <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 20px;">
                              Uppdraget <strong style="color: #ffffff;">"${escapeHtml(assignment.title)}"</strong> har tagits bort eftersom ingen bekräftelse mottogs inom 24 timmar.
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
                `,
              }),
            });
          } catch (e) {
            console.error("Email error for expired assignment:", e);
          }
        }
      }
    }

    // 2. Send confirmation emails for assignments expiring within 24 hours that haven't been notified yet
    const warningWindow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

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
      console.log(`Sending confirmation emails for ${toNotify.length} expiring assignments`);

      for (const assignment of toNotify) {
        const token = generateToken();

        // Save token and mark as notified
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
                subject: `Bekräfta ditt uppdrag: "${escapeHtml(assignment.title.slice(0, 50))}"`,
                html: `
                  <!DOCTYPE html>
                  <html>
                  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
                  <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000000; padding: 40px 16px;">
                      <tr><td align="center">
                        <table width="560" cellpadding="0" cellspacing="0" style="max-width: 560px; width: 100%;">
                          <tr><td style="background: #000000; border-radius: 16px 16px 0 0; padding: 40px 32px; text-align: center; border-bottom: 1px solid #222;">
                            <img src="${logoUrl}" alt="Frilanshem" style="height: 48px; margin-bottom: 12px;" />
                            <p style="color: #ffffff; font-size: 16px; font-weight: 700; margin: 0;">Frilanshem</p>
                          </td></tr>
                          <tr><td style="background: #0a0a0a; padding: 40px 32px;">
                            <h1 style="font-size: 22px; color: #ffffff; margin: 0 0 16px; font-weight: 700;">Ditt uppdrag behöver bekräftas</h1>
                            <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 20px;">
                              Ditt uppdrag <strong style="color: #ffffff;">"${escapeHtml(assignment.title)}"</strong> har varit aktivt i 7 dagar. 
                              För att hålla det synligt för frilansare behöver du bekräfta att du fortfarande söker hjälp.
                            </p>
                            <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 28px;">
                              <p style="margin: 0; color: #ff9900; font-size: 14px; font-weight: 600;">⚠️ Om du inte bekräftar inom 24 timmar tas uppdraget bort automatiskt.</p>
                            </div>
                            <div style="text-align: center;">
                              <a href="${confirmUrl}" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Ja, jag söker fortfarande →</a>
                            </div>
                            <p style="color: #666666; font-size: 13px; text-align: center; margin: 20px 0 0;">
                              Om du har hittat en frilansare kan du ignorera detta mejl.
                            </p>
                          </td></tr>
                          <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
                            <p style="margin: 0; color: #666666; font-size: 12px;">© Frilanshem</p>
                          </td></tr>
                        </table>
                      </td></tr>
                    </table>
                  </body>
                  </html>
                `,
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

    console.log(`Done. Expired: ${expiredCount}, Confirmation emails sent: ${sentCount}`);

    return new Response(
      JSON.stringify({ expired: expiredCount, confirmationsSent: sentCount }),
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
