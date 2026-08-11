import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isInternalRequest, forbidden } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface AssignmentNotification {
  assignmentId: string;
  title: string;
  county?: string;
  municipality?: string;
  city?: string;
  category: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!isInternalRequest(req)) {
      console.warn("Rejected non-internal call");
      return forbidden(corsHeaders);
    }

    const data: AssignmentNotification = await req.json();
    console.log("Notifying freelancers about new assignment:", data.title);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    let query = supabase
      .from("freelancer_notification_preferences")
      .select("*, freelancer_profiles!inner(email, full_name)")

    const { data: prefs, error } = await query;

    if (error) {
      console.error("Error fetching preferences:", error);
      throw error;
    }

    if (!prefs || prefs.length === 0) {
      console.log("No notification preferences found");
      return new Response(JSON.stringify({ sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const matching = prefs.filter((p: any) => {
      if (p.county && data.county && p.county !== data.county) return false;
      if (p.municipality && data.municipality && p.municipality !== data.municipality) return false;
      if (p.city && data.city && p.city !== data.city) return false;
      if (p.category && p.category !== data.category) return false;
      return true;
    });

    console.log(`Found ${matching.length} matching preferences`);

    let sentCount = 0;
    const safeTitle = escapeHtml(data.title.slice(0, 200));
    const location = [data.county, data.municipality, data.city].filter(Boolean).join(", ");
    const alreadyNotified = new Set<string>();

    for (const pref of matching) {
      const profile = (pref as any).freelancer_profiles;
      if (!profile) continue;
      if (alreadyNotified.has(profile.email)) continue;

      if (pref.notify_email && profile.email) {
        alreadyNotified.add(profile.email);

        const html = `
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
                          <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">Nytt uppdrag tillgängligt!</h1>
                          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                            Hej ${escapeHtml(profile.full_name)}, ett nytt uppdrag som matchar din bevakning har publicerats.
                          </p>
                          <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 28px;">
                            <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Uppdrag</p>
                            <p style="margin: 0 0 12px; color: #ffffff; font-size: 17px; font-weight: 600;">${safeTitle}</p>
                            ${location ? `<p style="margin: 0; color: #a0a0a0; font-size: 14px;">📍 ${escapeHtml(location)}</p>` : ""}
                          </div>
                          <div style="text-align: center;">
                            <a href="https://frilanshem.se/dashboard" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Se uppdraget →</a>
                          </div>
                        </td></tr>
                        <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
                          <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
                          <p style="margin: 0; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
                          <p style="color: #444444; font-size: 11px; margin: 12px 0 0;">Du får detta mejl p.g.a. din uppdragsbevakning.</p>
                        </td></tr>
                      </table>
                    </td></tr>
                  </table>
                </body>
                </html>
              `;

        const text = `Nytt uppdrag tillgängligt!\n\n${data.title}${location ? `\nPlats: ${location}` : ""}\n\nSe uppdraget: https://frilanshem.se/dashboard\n\nDu får detta mejl p.g.a. din uppdragsbevakning.`;

        try {
          const messageId = crypto.randomUUID();
          const recipient = String(profile.email).toLowerCase();

          // Transactional emails require an unsubscribe token; reuse one per address.
          let unsubscribeToken: string | undefined;
          const { data: existingToken } = await supabase
            .from("email_unsubscribe_tokens")
            .select("token")
            .eq("email", recipient)
            .maybeSingle();
          unsubscribeToken = existingToken?.token as string | undefined;

          if (!unsubscribeToken) {
            const newToken = crypto.randomUUID();
            const { error: tokenInsertError } = await supabase
              .from("email_unsubscribe_tokens")
              .insert({ email: recipient, token: newToken });
            if (tokenInsertError) {
              const { data: racedToken } = await supabase
                .from("email_unsubscribe_tokens")
                .select("token")
                .eq("email", recipient)
                .maybeSingle();
              unsubscribeToken = racedToken?.token as string | undefined;
            } else {
              unsubscribeToken = newToken;
            }
          }

          if (!unsubscribeToken) {
            console.error("Could not resolve unsubscribe token for", recipient);
            continue;
          }

          await supabase.from("email_send_log").insert({
            message_id: messageId,
            template_name: "assignment_watch",
            recipient_email: recipient,
            status: "pending",
          });


          const { error: enqueueError } = await supabase.rpc("enqueue_email", {
            queue_name: "transactional_emails",
            payload: {
              message_id: messageId,
              idempotency_key: `watch-${data.assignmentId}-${pref.id}`,
              to: recipient,
              from: "Frilanshem <noreply@frilanshem.se>",
              sender_domain: "notify.frilanshem.se",
              subject: `Nytt uppdrag: ${data.title.slice(0, 120)}`,
              html,
              text,
              purpose: "transactional",
              label: "assignment_watch",
              unsubscribe_token: unsubscribeToken,
              queued_at: new Date().toISOString(),

            },
          });

          if (enqueueError) {
            console.error("Failed to enqueue watch email", enqueueError);
            continue;
          }
          sentCount++;
        } catch (e) {
          console.error("Email error:", e);
        }
      }
    }


    return new Response(JSON.stringify({ sent: sentCount }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in notify-new-assignment:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
