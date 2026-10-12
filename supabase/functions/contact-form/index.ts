import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { premiumEmail } from "../_shared/premium-email.ts";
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
      // Branding stays public while profile images stay private.
      const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/public-logo";
      
      // HTML-escape user inputs for email safety
      const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const safeName = esc(name);
      const safeEmail = esc(email);
      const safePhone = phone ? esc(phone) : null;
      const safeSubject = esc(subject);
      const safeMessage = esc(message).replace(/\n/g, "<br>");

      try {
        // Only the support inbox is emailed; never send to caller-supplied addresses.
        await Promise.all([
          resend.emails.send({
            from: "Frilanshem <noreply@frilanshem.se>",
            to: [adminEmail],
            subject: `Nytt kontaktformulär: ${subject}`,
            html: `
              ${premiumEmail("", "", `
                        <h2 style="font-size: 20px; color: #ffffff; margin: 0 0 24px; font-weight: 700;">Nytt meddelande från kontaktformuläret</h2>
                        <div style="background: #1c1c1e; border: 1px solid #38383a; border-radius: 12px; padding: 24px; margin-bottom: 16px;">
                          <p style="margin: 0 0 8px; color: #b8b8bd; font-size: 13px;"><strong style="color: #ffffff;">Namn:</strong> ${safeName}</p>
                          <p style="margin: 0 0 8px; color: #b8b8bd; font-size: 13px;"><strong style="color: #ffffff;">E-post:</strong> ${safeEmail}</p>
                          ${safePhone ? `<p style="margin: 0 0 8px; color: #b8b8bd; font-size: 13px;"><strong style="color: #ffffff;">Telefon:</strong> ${safePhone}</p>` : ''}
                          <p style="margin: 0 0 8px; color: #b8b8bd; font-size: 13px;"><strong style="color: #ffffff;">Ämne:</strong> ${safeSubject}</p>
                          <div style="border-top: 1px solid #38383a; margin-top: 12px; padding-top: 12px;">
                            <p style="margin: 0 0 4px; color: #ffffff; font-size: 13px; font-weight: 600;">Meddelande:</p>
                            <p style="margin: 0; color: #cccccc; font-size: 14px; line-height: 1.6;">${safeMessage}</p>
                          </div>
                        </div>
                      `)}
            `,
          }),
        ]);
        console.log("Admin notification sent");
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
