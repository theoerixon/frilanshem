import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const ELKS_API_USERNAME = Deno.env.get("ELKS_API_USERNAME");
const ELKS_API_PASSWORD = Deno.env.get("ELKS_API_PASSWORD");
const ELKS_SENDER = Deno.env.get("ELKS_SENDER") || "Frilanshem";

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

async function sendSms(to: string, message: string) {
  if (!ELKS_API_USERNAME || !ELKS_API_PASSWORD) {
    console.log("46elks not configured, skipping SMS");
    return;
  }
  try {
    const res = await fetch("https://api.46elks.com/a1/sms", {
      method: "POST",
      headers: {
        Authorization: "Basic " + btoa(`${ELKS_API_USERNAME}:${ELKS_API_PASSWORD}`),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        from: ELKS_SENDER,
        to,
        message,
      }),
    });
    if (!res.ok) {
      console.error("46elks SMS error:", await res.text());
    } else {
      console.log("SMS sent to", to);
    }
  } catch (e) {
    console.error("SMS send error:", e);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: AssignmentNotification = await req.json();
    console.log("Notifying freelancers about new assignment:", data.title);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Find matching freelancer preferences
    let query = supabase
      .from("freelancer_notification_preferences")
      .select("*, freelancer_profiles!inner(email, phone, full_name)")

    // We fetch all and filter in code for flexibility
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

    // Filter matching preferences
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

    for (const pref of matching) {
      const profile = (pref as any).freelancer_profiles;
      if (!profile) continue;

      // Send email
      if (pref.notify_email && RESEND_API_KEY && profile.email) {
        try {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
              from: "Frilanshem <noreply@frilanshem.se>",
              to: [profile.email],
              subject: `Nytt uppdrag: ${safeTitle}`,
              html: `
                <div style="font-family: -apple-system, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
                  <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
                  <h2 style="color: #1e293b;">🔔 Nytt uppdrag tillgängligt!</h2>
                  <p>Hej ${escapeHtml(profile.full_name)},</p>
                  <p>Ett nytt uppdrag som matchar din bevakning har publicerats:</p>
                  <div style="background: #f8fafc; border-radius: 12px; padding: 16px; margin: 16px 0; border: 1px solid #e2e8f0;">
                    <p style="font-weight: 600; margin: 0 0 4px;">${safeTitle}</p>
                    ${location ? `<p style="color: #64748b; font-size: 14px; margin: 0;">📍 ${escapeHtml(location)}</p>` : ""}
                  </div>
                  <a href="https://frilanshem.lovable.app/dashboard" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Se uppdraget</a>
                  <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">Du får detta mejl p.g.a. din uppdragsbevakning på Frilanshem.</p>
                </div>
              `,
            }),
          });
          sentCount++;
        } catch (e) {
          console.error("Email error:", e);
        }
      }

      // Send SMS
      if (pref.notify_sms && profile.phone) {
        const smsMsg = `Nytt uppdrag på Frilanshem: "${data.title.slice(0, 80)}"${location ? ` i ${location}` : ""}. Se mer: https://frilanshem.lovable.app/dashboard`;
        await sendSms(profile.phone, smsMsg);
        sentCount++;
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
