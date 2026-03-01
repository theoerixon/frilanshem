import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// In-memory rate limiting: max 5 submissions per IP per hour
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count++;
  return true;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Rate limiting
    const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!checkRateLimit(clientIP)) {
      return new Response(
        JSON.stringify({ error: "För många förfrågningar. Försök igen senare." }),
        { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { name, email, phone, subject, message } = await req.json();

    // Validate inputs
    if (!name || !email || !subject || !message) {
      throw new Error("Alla fält är obligatoriska");
    }

    if (name.length > 100 || email.length > 255 || subject.length > 200 || message.length > 2000 || (phone && phone.length > 20)) {
      throw new Error("Ett eller flera fält överskrider maxlängden");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error("Ogiltig e-postadress");
    }

    // Save to database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: dbError } = await supabase
      .from("contact_submissions")
      .insert({ name, email, phone: phone || null, subject, message });

    if (dbError) {
      console.error("Database error:", dbError);
      throw new Error("Kunde inte spara meddelandet");
    }

    // Send notification email to admin
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const adminEmail = "support@frilanshem.se";

    if (resendKey && adminEmail) {
      const resend = new Resend(resendKey);
      const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";
      
      // HTML-escape user inputs for email safety
      const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const safeName = esc(name);
      const safeEmail = esc(email);
      const safePhone = phone ? esc(phone) : null;
      const safeSubject = esc(subject);
      const safeMessage = esc(message).replace(/\n/g, "<br>");

      try {
        // Send admin notification and customer confirmation in parallel
        await Promise.all([
          resend.emails.send({
            from: "Frilanshem <noreply@frilanshem.se>",
            to: [adminEmail],
            subject: `Nytt kontaktformulär: ${subject}`,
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
                        <p style="color: #ffffff; font-size: 16px; font-weight: 700; margin: 0 0 8px;">Frilanshem</p>
                        <p style="color: #999999; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; margin: 0; font-weight: 500;">Admin-notifiering</p>
                      </td></tr>
                      <tr><td style="background: #0a0a0a; padding: 40px 32px;">
                        <h2 style="font-size: 20px; color: #ffffff; margin: 0 0 24px; font-weight: 700;">Nytt meddelande från kontaktformuläret</h2>
                        <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 16px;">
                          <p style="margin: 0 0 8px; color: #a0a0a0; font-size: 13px;"><strong style="color: #ffffff;">Namn:</strong> ${safeName}</p>
                          <p style="margin: 0 0 8px; color: #a0a0a0; font-size: 13px;"><strong style="color: #ffffff;">E-post:</strong> ${safeEmail}</p>
                          ${safePhone ? `<p style="margin: 0 0 8px; color: #a0a0a0; font-size: 13px;"><strong style="color: #ffffff;">Telefon:</strong> ${safePhone}</p>` : ''}
                          <p style="margin: 0 0 8px; color: #a0a0a0; font-size: 13px;"><strong style="color: #ffffff;">Ämne:</strong> ${safeSubject}</p>
                          <div style="border-top: 1px solid #2a2a2a; margin-top: 12px; padding-top: 12px;">
                            <p style="margin: 0 0 4px; color: #ffffff; font-size: 13px; font-weight: 600;">Meddelande:</p>
                            <p style="margin: 0; color: #cccccc; font-size: 14px; line-height: 1.6;">${safeMessage}</p>
                          </div>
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
            `,
          }),
          resend.emails.send({
            from: "Frilanshem <noreply@frilanshem.se>",
            to: [email],
            subject: "Vi har tagit emot ditt ärende – Frilanshem",
            html: `
              <!DOCTYPE html>
              <html>
              <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
               <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000000; padding: 40px 16px;">
                  <tr><td align="center">
                    <table width="560" cellpadding="0" cellspacing="0" style="max-width: 560px; width: 100%;">
                      
                      <!-- Header -->
                      <tr><td style="background: #000000; border-radius: 16px 16px 0 0; padding: 40px 32px; text-align: center; border-bottom: 1px solid #222;">
                        <img src="${logoUrl}" alt="Frilanshem" style="height: 48px; margin-bottom: 12px;" />
                        <p style="color: #ffffff; font-size: 16px; font-weight: 700; margin: 0 0 8px;">Frilanshem</p>
                        <p style="color: #999999; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; margin: 0; font-weight: 500;">Din väg till rätt frilansare</p>
                      </td></tr>
                      
                      <!-- Body -->
                      <tr><td style="background: #0a0a0a; padding: 40px 32px;">
                        <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">Tack, ${safeName}!</h1>
                        <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                          Vi har mottagit ditt meddelande och vårt team arbetar med att hantera ditt ärende. Du kan förvänta dig ett svar inom <strong style="color: #ffffff;">24 timmar</strong> under vardagar.
                        </p>
                        
                        <!-- Ärende-kort -->
                        <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 28px;">
                          <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Ditt ärende</p>
                          <p style="margin: 0 0 12px; color: #ffffff; font-size: 17px; font-weight: 600;">${safeSubject}</p>
                          <div style="border-top: 1px solid #2a2a2a; padding-top: 12px;">
                            <p style="margin: 0; color: #cccccc; font-size: 14px; line-height: 1.6;">${safeMessage}</p>
                          </div>
                        </div>
                        
                        <!-- CTA -->
                        <p style="color: #a0a0a0; font-size: 14px; line-height: 1.6; margin: 0;">
                          Har du kompletterande information? Svara gärna direkt på detta mail eller kontakta oss på
                          <a href="mailto:support@frilanshem.se" style="color: #ffffff; font-weight: 600; text-decoration: none;">support@frilanshem.se</a>.
                        </p>
                      </td></tr>
                      
                      <!-- Footer -->
                      <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
                        <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
                        <p style="margin: 0; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
                      </td></tr>
                      
                    </table>
                  </td></tr>
                </table>
              </body>
              </html>
            `,
          }),
        ]);
        console.log("Admin and confirmation emails sent successfully");
      } catch (emailError) {
        console.error("Failed to send email(s):", emailError);
        // Don't fail the request if email fails - the submission is saved
      }
    } else {
      console.log("Resend or admin email not configured, skipping emails");
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Contact form error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
