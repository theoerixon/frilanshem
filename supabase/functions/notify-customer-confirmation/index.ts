import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface CustomerConfirmation {
  name: string;
  email: string;
  title: string;
  category: string;
  budget: string;
  timeline: string;
  description: string;
  requestId: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && !email.includes('\n') && !email.includes('\r') && email.length <= 255;
}

const CATEGORY_LABELS: Record<string, string> = {
  webdev: "Webbutveckling",
  design: "Design & Grafik",
  marketing: "Marknadsföring",
  copywriting: "Copywriting & Text",
  video: "Video & Animation",
  photo: "Fotografi",
  consulting: "Konsulttjänster",
  other: "Övrigt",
};

const BUDGET_LABELS: Record<string, string> = {
  "5000": "Under 5 000 kr",
  "15000": "5 000 - 15 000 kr",
  "30000": "15 000 - 30 000 kr",
  "50000": "30 000 - 50 000 kr",
  "100000": "50 000 - 100 000 kr",
  "100000+": "Över 100 000 kr",
};

const TIMELINE_LABELS: Record<string, string> = {
  asap: "Så snart som möjligt",
  "1week": "Inom 1 vecka",
  "2weeks": "Inom 2 veckor",
  "1month": "Inom 1 månad",
  flexible: "Flexibelt",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const requestId = String(body?.requestId ?? "").trim();

    if (!/^[0-9a-fA-F-]{36}$/.test(requestId)) {
      return new Response(
        JSON.stringify({ error: "Invalid request" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } },
      );
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );

    // Never trust the client payload: everything (including the recipient
    // address) is read from the stored request so this cannot be used as a
    // relay to arbitrary addresses.
    const { data: request, error: requestError } = await adminClient
      .from("freelancer_requests")
      .select("id, name, email, title, category, budget, timeline, description, created_at")
      .eq("id", requestId)
      .maybeSingle();

    if (requestError || !request) {
      return new Response(
        JSON.stringify({ error: "Request not found" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } },
      );
    }

    // Only confirm freshly created requests (guards against replay/spam).
    const createdAt = request.created_at ? new Date(request.created_at).getTime() : 0;
    if (!createdAt || Date.now() - createdAt > 60 * 60 * 1000) {
      return new Response(
        JSON.stringify({ error: "Request no longer eligible for confirmation" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } },
      );
    }

    const data: CustomerConfirmation = {
      name: request.name ?? "",
      email: request.email ?? "",
      title: request.title ?? "",
      category: request.category ?? "",
      budget: String(request.budget ?? ""),
      timeline: request.timeline ?? "",
      description: request.description ?? "",
      requestId,
    };

    if (!isValidEmail(data.email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Keep conversation record for internal linkage (customer portal fallback still works),
    // but no code is shown in the email.
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (supabaseUrl && supabaseServiceKey && data.requestId) {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      try {
        await supabase.rpc("create_request_conversation", {
          p_request_id: data.requestId,
          p_customer_email: data.email,
          p_customer_name: data.name,
        });
      } catch (err) {
        console.error("create_request_conversation failed (non-fatal):", err);
      }
    }

    const safeName = escapeHtml(data.name.slice(0, 100));
    const safeTitle = escapeHtml(data.title.slice(0, 100));
    const safeDescription = escapeHtml(data.description.slice(0, 2000));
    const categoryLabel = CATEGORY_LABELS[data.category] || data.category.replace(/^annat:/, "");
    const budgetLabel = BUDGET_LABELS[data.budget] || data.budget;
    const timelineLabel = TIMELINE_LABELS[data.timeline] || data.timeline;

    const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

    const emailHtml = `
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
                <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">Tack för din förfrågan!</h1>
                <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                  Hej <strong style="color: #ffffff;">${safeName}</strong>, vi har mottagit din förfrågan och den är nu synlig för frilansare som matchar din förfrågan. Så snart en frilansare accepterar uppdraget får du ett mail med deras kontaktuppgifter direkt.
                </p>

                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <p style="margin: 0 0 16px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">Din förfrågan</p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr><td style="padding: 8px 0; color: #888888; font-size: 14px; width: 110px; vertical-align: top;">Uppdrag</td><td style="padding: 8px 0; color: #ffffff; font-size: 14px; font-weight: 600;">${safeTitle}</td></tr>
                    <tr><td style="padding: 8px 0; color: #888888; font-size: 14px; vertical-align: top;">Kategori</td><td style="padding: 8px 0; color: #e5e5e5; font-size: 14px;">${escapeHtml(categoryLabel)}</td></tr>
                    <tr><td style="padding: 8px 0; color: #888888; font-size: 14px; vertical-align: top;">Budget</td><td style="padding: 8px 0; color: #e5e5e5; font-size: 14px;">${escapeHtml(budgetLabel)}</td></tr>
                    <tr><td style="padding: 8px 0; color: #888888; font-size: 14px; vertical-align: top;">Tidsram</td><td style="padding: 8px 0; color: #e5e5e5; font-size: 14px;">${escapeHtml(timelineLabel)}</td></tr>
                    <tr><td style="padding: 12px 0 4px; color: #888888; font-size: 14px; vertical-align: top;" colspan="2">
                      <div style="border-top: 1px solid #2a2a2a; padding-top: 14px;">
                        <p style="margin: 0 0 8px; color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Beskrivning</p>
                        <p style="margin: 0; color: #e5e5e5; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${safeDescription}</p>
                      </div>
                    </td></tr>
                  </table>
                </div>

                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 22px; margin-bottom: 28px;">
                  <p style="margin: 0 0 14px; color: #ffffff; font-size: 15px; font-weight: 600;">Vad händer nu?</p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6;">1. Din förfrågan visas för matchande frilansare i vårt nätverk.</td></tr>
                    <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6;">2. När en frilansare accepterar får du ett mail med deras kontaktuppgifter.</td></tr>
                    <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6;">3. Ni kontaktar varandra direkt och kommer överens om upplägget.</td></tr>
                  </table>
                </div>

                <div style="text-align: center;">
                  <a href="https://frilanshem.se" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Besök Frilanshem →</a>
                </div>
              </td></tr>
              <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
                <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
                <p style="margin: 0; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `;

    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ success: true, emailSent: false }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [data.email],
        subject: `✓ Din förfrågan "${data.title}" har tagits emot`,
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      return new Response(JSON.stringify({ success: true, emailSent: false }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const emailResponse = await res.json();
    return new Response(JSON.stringify({ success: true, emailSent: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-customer-confirmation:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
