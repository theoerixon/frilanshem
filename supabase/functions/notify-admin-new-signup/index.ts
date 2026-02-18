import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NewSignupRequest {
  freelancerName: string;
  freelancerEmail: string;
  registeredAt: string;
}

// HTML escape function to prevent XSS in emails
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/[\r\n]/g, ''); // Remove newlines to prevent header injection
}

// Email validation function
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && !email.includes('\n') && !email.includes('\r') && email.length <= 255;
}

// Sanitize name field
function sanitizeName(name: string): string {
  return name
    .replace(/[\r\n]/g, '')
    .slice(0, 100);
}

const handler = async (req: Request): Promise<Response> => {
  console.log("notify-admin-new-signup function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication - only authenticated users can trigger this
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.error("No authorization header provided");
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      console.error("Invalid token:", claimsError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const userId = claimsData.claims.sub;
    console.log(`Authenticated user: ${userId}`);

    const { freelancerName, freelancerEmail, registeredAt }: NewSignupRequest = await req.json();
    
    // Validate inputs
    if (!freelancerName || !freelancerEmail || !registeredAt) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!isValidEmail(freelancerEmail)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Sanitize inputs
    const safeName = sanitizeName(freelancerName);
    const safeEmail = freelancerEmail.trim().toLowerCase();

    console.log(`New signup notification for: ${safeName} (${safeEmail})`);

    // Admin email - you can change this to your actual admin email
    const adminEmail = Deno.env.get("ADMIN_EMAIL") || "admin@example.com";
    
    const formattedDate = new Date(registeredAt).toLocaleString("sv-SE", {
      dateStyle: "long",
      timeStyle: "short",
    });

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
                <p style="color: #999999; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; margin: 0; font-weight: 500;">Admin-notifiering</p>
              </td></tr>
              <tr><td style="background: #0a0a0a; padding: 40px 32px;">
                <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">🎉 Ny frilansare registrerad!</h1>
                <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                  En ny frilansare har registrerat sig och väntar på granskning.
                </p>
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr><td style="padding: 8px 0; color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Namn</td></tr>
                    <tr><td style="padding: 0 0 16px; color: #ffffff; font-size: 16px; font-weight: 600;">${escapeHtml(safeName)}</td></tr>
                    <tr><td style="padding: 8px 0; color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">E-postadress</td></tr>
                    <tr><td style="padding: 0 0 16px; color: #ffffff; font-size: 16px;">${escapeHtml(safeEmail)}</td></tr>
                    <tr><td style="padding: 8px 0; color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Registrerad</td></tr>
                    <tr><td style="padding: 0; color: #a0a0a0; font-size: 14px;">${escapeHtml(formattedDate)}</td></tr>
                  </table>
                </div>
                <div style="text-align: center;">
                  <a href="https://frilanshem.lovable.app/admin" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Öppna adminpanelen →</a>
                </div>
              </td></tr>
              <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
                <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
                <p style="margin: 0; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Admin-notifiering</p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `;

    // Send email using Resend API directly
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [adminEmail],
        subject: `Nytt frilansarkonto registrerat: ${escapeHtml(safeName)}`,
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const emailResponse = await res.json();
    console.log("Admin notification email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in notify-admin-new-signup function:", error);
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
