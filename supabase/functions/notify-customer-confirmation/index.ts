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

// HTML escape function to prevent XSS
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Validate email format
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
  console.log("notify-customer-confirmation function called");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: CustomerConfirmation = await req.json();
    console.log("Received confirmation data for:", data.email);

    if (!isValidEmail(data.email)) {
      console.error("Invalid email format:", data.email);
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create Supabase client to generate conversation code
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Supabase credentials not configured");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Generate unique conversation code for this request
    let uniqueCode = "";
    try {
      const { data: codeData, error: codeError } = await supabase
        .rpc("create_request_conversation", {
          p_request_id: data.requestId,
          p_customer_email: data.email,
          p_customer_name: data.name,
        });

      if (codeError) {
        console.error("Error generating conversation code:", codeError);
        throw codeError;
      }

      if (codeData && codeData.length > 0) {
        uniqueCode = codeData[0].unique_code;
        console.log("Generated conversation code:", uniqueCode);
      }
    } catch (err) {
      console.error("Failed to generate conversation code:", err);
      // Continue without code if it fails
    }

    const safeName = escapeHtml(data.name.slice(0, 100));
    const safeTitle = escapeHtml(data.title.slice(0, 100));
    const categoryLabel = CATEGORY_LABELS[data.category] || data.category.replace(/^annat:/, "");
    const budgetLabel = BUDGET_LABELS[data.budget] || data.budget;
    const timelineLabel = TIMELINE_LABELS[data.timeline] || data.timeline;

    const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";
    
    const codeSection = uniqueCode ? `
      <div style="background: #151515; border: 2px solid #333; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px;">
        <p style="margin: 0 0 8px; color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Din unika uppföljningskod</p>
        <p style="margin: 0 0 12px; color: #ffffff; font-size: 36px; font-weight: 800; letter-spacing: 6px; font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;">${uniqueCode}</p>
        <p style="margin: 0; color: #666666; font-size: 12px;">Använd denna kod för att följa din förfrågan</p>
      </div>
      <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <p style="margin: 0 0 12px; color: #ffffff; font-size: 15px; font-weight: 600;">Så använder du din kod:</p>
        <table cellpadding="0" cellspacing="0" style="width: 100%;">
          <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">1. Gå till <a href="https://frilanshem.se" style="color: #ffffff; text-decoration: none; font-weight: 600;">frilanshem.se</a></td></tr>
          <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">2. Klicka på "Ange din kod" högst upp</td></tr>
          <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">3. Ange din kod för att se status på din förfrågan</td></tr>
          <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">4. När en frilansare tar sig an ditt uppdrag kan du chatta direkt!</td></tr>
        </table>
      </div>
    ` : '';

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
                  Hej <strong style="color: #ffffff;">${safeName}</strong>, vi har mottagit din förfrågan och börjar genast leta efter den perfekta frilansaren för ditt projekt.
                </p>
                
                ${codeSection}
                
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Din förfrågan</p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%; margin-top: 12px;">
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px; width: 100px;">Uppdrag:</td><td style="padding: 6px 0; color: #ffffff; font-size: 14px; font-weight: 600;">${safeTitle}</td></tr>
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">Kategori:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${escapeHtml(categoryLabel)}</td></tr>
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">Budget:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${escapeHtml(budgetLabel)}</td></tr>
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">Tidsram:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${escapeHtml(timelineLabel)}</td></tr>
                  </table>
                </div>
                
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                  <p style="margin: 0 0 12px; color: #ffffff; font-size: 15px; font-weight: 600;">Vad händer nu?</p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">1. Vi granskar din förfrågan och matchar dig med lämpliga frilansare</td></tr>
                    <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">2. Du får ett mail när en frilansare tar sig an ditt uppdrag</td></tr>
                    <tr><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">3. Ni kommer överens om detaljer och påbörjar samarbetet</td></tr>
                  </table>
                </div>
                
                <div style="text-align: center; margin-bottom: 24px;">
                  <a href="https://frilanshem.se" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Besök Frilanshem →</a>
                </div>
                
                <div style="background: #1a1a0a; border: 1px solid #333300; border-radius: 8px; padding: 14px 18px;">
                  <p style="margin: 0; color: #cccc88; font-size: 13px;">⚠️ <strong>Viktigt:</strong> Spara din kod! Du behöver den för att följa din förfrågan.</p>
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
      console.error("RESEND_API_KEY not configured; confirmation email skipped");
      return new Response(JSON.stringify({ success: true, emailSent: false, code: uniqueCode }), {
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
        subject: `✓ Din förfrågan har tagits emot${uniqueCode ? ` - Kod: ${uniqueCode}` : ""}`,
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      return new Response(JSON.stringify({ success: true, emailSent: false, code: uniqueCode }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const emailResponse = await res.json();
    console.log("Customer confirmation email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailSent: true, data: emailResponse, code: uniqueCode }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-customer-confirmation function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
