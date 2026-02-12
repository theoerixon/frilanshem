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

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #16a34a 0%, #22c55e 100%); padding: 40px 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
          <h1 style="color: #fff; margin: 0; font-size: 28px;">✓ Uppdraget är slutfört!</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">${safeTitle}</p>
        </div>
        
        <div style="background: white; padding: 40px 30px; border-radius: 0 0 12px 12px;">
          <p style="font-size: 16px; margin-top: 0;">Hej ${safeCustomerName}!</p>
          
          <p style="color: #666;">
            Fantastiska nyheter! <strong>${safeFreelancerName}</strong> har markerat ditt uppdrag som slutfört. 
            Vi hoppas att du är nöjd med resultatet!
          </p>
          
          <div style="background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); padding: 30px; border-radius: 12px; margin: 25px 0; text-align: center;">
            <h3 style="color: #000; font-size: 18px; margin: 0 0 10px; font-weight: 600;">⭐ Lämna ett omdöme</h3>
            <p style="color: rgba(0,0,0,0.7); font-size: 14px; margin: 0 0 20px;">
              Din feedback hjälper andra kunder att hitta rätt frilansare och hjälper ${safeFreelancerName} att förbättras.
            </p>
            <a href="${reviewUrl}" style="display: inline-block; background: #000; color: #fff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
              Lämna omdöme
            </a>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <h4 style="color: #333; font-size: 14px; margin: 0 0 10px;">Din unika kod</h4>
            <code style="display: inline-block; padding: 10px 20px; background: #e5e7eb; border-radius: 6px; font-family: 'Courier New', monospace; font-size: 18px; font-weight: bold; letter-spacing: 2px;">${data.conversationCode}</code>
            <p style="color: #666; font-size: 12px; margin: 10px 0 0;">
              Använd denna kod för att se uppdraget och lämna ditt omdöme.
            </p>
          </div>
          
          <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 25px;">
            <p style="color: #666; font-size: 14px; margin: 0;">
              Tack för att du använde Frilanshem! Vi hoppas att du är nöjd med ditt samarbete.
            </p>
          </div>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          <p style="margin: 0;">© ${new Date().getFullYear()} Frilanshem. Alla rättigheter förbehållna.</p>
          <p style="margin: 5px 0 0;">Detta är ett automatiskt meddelande.</p>
        </div>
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
      const smsMsg = `Hej ${data.customerName}! Ditt uppdrag "${data.assignmentTitle.slice(0, 60)}" är nu slutfört. Lämna ett omdöme: https://frilanshem.lovable.app/?chat=${data.conversationCode}`;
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
