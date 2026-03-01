import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const ELKS_API_USERNAME = Deno.env.get("ELKS_API_USERNAME");
const ELKS_API_PASSWORD = Deno.env.get("ELKS_API_PASSWORD");
const ELKS_SENDER = Deno.env.get("ELKS_SENDER") || "Frilanshem";

async function sendSms(to: string, message: string) {
  if (!ELKS_API_USERNAME || !ELKS_API_PASSWORD) return;
  try {
    const res = await fetch("https://api.46elks.com/a1/sms", {
      method: "POST",
      headers: {
        Authorization: "Basic " + btoa(`${ELKS_API_USERNAME}:${ELKS_API_PASSWORD}`),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ from: ELKS_SENDER, to, message }),
    });
    if (!res.ok) console.error("46elks SMS error:", await res.text());
    else console.log("SMS sent to", to);
  } catch (e) {
    console.error("SMS send error:", e);
  }
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface CompletionNotification {
  assignmentId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  freelancerName: string;
  assignmentTitle: string;
  conversationCode: string;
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

const handler = async (req: Request): Promise<Response> => {
  console.log("notify-assignment-completed function called");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: CompletionNotification = await req.json();
    console.log("Received completion notification for:", data.customerEmail);

    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Resend API key not configured" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!isValidEmail(data.customerEmail)) {
      console.error("Invalid email format:", data.customerEmail);
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const safeCustomerName = escapeHtml(data.customerName.slice(0, 100));
    const safeFreelancerName = escapeHtml(data.freelancerName.slice(0, 100));
    const safeTitle = escapeHtml(data.assignmentTitle.slice(0, 200));
    const reviewUrl = `https://frilanshem.lovable.app/?chat=${data.conversationCode}`;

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
                <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">✓ Uppdraget är slutfört!</h1>
                <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                  Hej <strong style="color: #ffffff;">${safeCustomerName}</strong>, fantastiska nyheter! <strong style="color: #ffffff;">${safeFreelancerName}</strong> har markerat ditt uppdrag som slutfört.
                </p>
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                  <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Uppdrag</p>
                  <p style="margin: 0; color: #ffffff; font-size: 16px; font-weight: 600;">${safeTitle}</p>
                </div>
                <div style="background: #151515; border: 2px solid #333; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px;">
                  <p style="margin: 0 0 8px; color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Din unika kod</p>
                  <p style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: 4px; font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;">${data.conversationCode}</p>
                </div>
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
                  <p style="margin: 0 0 8px; color: #ffffff; font-size: 16px; font-weight: 600;">⭐ Lämna ett omdöme</p>
                  <p style="margin: 0 0 16px; color: #a0a0a0; font-size: 14px;">Din feedback hjälper andra kunder och hjälper ${safeFreelancerName} att förbättras.</p>
                  <a href="${reviewUrl}" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Lämna omdöme →</a>
                </div>
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
                  <p style="margin: 0 0 8px; color: #ffffff; font-size: 16px; font-weight: 600;">⭐ Betygsätt oss på Google</p>
                  <p style="margin: 0 0 16px; color: #a0a0a0; font-size: 14px;">Vi uppskattar din feedback – hjälp oss att bli ännu bättre!</p>
                  <a href="https://g.page/r/CZ6wAokXuFgWEAE/review" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Recensera på Google →</a>
                </div>
                <div style="text-align: center; margin-bottom: 24px;">
                  <p style="margin: 0; color: #a0a0a0; font-size: 15px; line-height: 1.7;">Tack för att du har valt att använda dig av <strong style="color: #ffffff;">Frilanshem</strong> – vi ser fram emot att hjälpa dig igen! 🙏</p>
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

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [data.customerEmail],
        subject: `✓ Ditt uppdrag "${safeTitle}" är slutfört – Lämna ett omdöme`,
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const emailResponse = await res.json();
    console.log("Completion notification email sent successfully:", emailResponse);

    // Send SMS to customer if phone available
    if (data.customerPhone) {
      const smsMsg = `Hej ${data.customerName}! Ditt uppdrag "${data.assignmentTitle.slice(0, 60)}" är nu slutfört. Tack för att du valt Frilanshem! Lämna omdöme: https://frilanshem.lovable.app/?chat=${data.conversationCode} | Google: https://g.page/r/CZ6wAokXuFgWEAE/review`;
      await sendSms(data.customerPhone, smsMsg);
    }

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-assignment-completed function:", error);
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
