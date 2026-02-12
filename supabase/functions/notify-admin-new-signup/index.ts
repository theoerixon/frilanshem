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

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: white; padding: 30px; border-radius: 12px 12px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 12px 12px; }
          .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
          .label { font-size: 12px; color: #6b7280; text-transform: uppercase; margin-bottom: 4px; }
          .value { font-size: 16px; font-weight: 500; color: #1f2937; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
            <h1 style="margin: 0; font-size: 24px;">🎉 Ny frilansare registrerad!</h1>
          </div>
          <div class="content">
            <p>En ny frilansare har registrerat sig på Frilanshem och väntar på granskning.</p>
            
            <div class="info-box">
              <div style="margin-bottom: 16px;">
                <div class="label">Namn</div>
                <div class="value">${escapeHtml(safeName)}</div>
              </div>
              <div style="margin-bottom: 16px;">
                <div class="label">E-postadress</div>
                <div class="value">${escapeHtml(safeEmail)}</div>
              </div>
              <div>
                <div class="label">Registrerad</div>
                <div class="value">${escapeHtml(formattedDate)}</div>
              </div>
            </div>
            
            <p>Gå till admin-panelen för att granska och godkänna kontot.</p>
            
            <div class="footer">
              <p>Detta är ett automatiskt meddelande från Frilanshem.</p>
            </div>
          </div>
        </div>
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
