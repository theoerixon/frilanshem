import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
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
      const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png";
      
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
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px;">
                <img src="${logoUrl}" alt="Frilanshem" style="height: 40px; margin-bottom: 24px;" />
                <h2 style="font-size: 20px; color: #111; margin-bottom: 16px;">Nytt meddelande från kontaktformuläret</h2>
                <p><strong>Namn:</strong> ${safeName}</p>
                <p><strong>E-post:</strong> ${safeEmail}</p>
                ${safePhone ? `<p><strong>Telefon:</strong> ${safePhone}</p>` : ''}
                <p><strong>Ämne:</strong> ${safeSubject}</p>
                <p><strong>Meddelande:</strong></p>
                <p>${safeMessage}</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
                <p style="color: #aaa; font-size: 12px;">Frilanshem – Din plattform för frilansare</p>
              </div>
            `,
          }),
          resend.emails.send({
            from: "Frilanshem <noreply@frilanshem.se>",
            to: [email],
            subject: "Vi har tagit emot ditt meddelande – Frilanshem",
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px;">
                <img src="${logoUrl}" alt="Frilanshem" style="height: 40px; margin-bottom: 24px;" />
                <h1 style="font-size: 22px; color: #111; margin-bottom: 16px;">Tack för ditt meddelande, ${safeName}!</h1>
                <p style="color: #444; line-height: 1.6; margin-bottom: 16px;">
                  Vi har tagit emot ditt ärende och återkommer så snart vi kan, vanligtvis inom 24 timmar under vardagar.
                </p>
                <div style="background: #f7f7f7; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                  <p style="margin: 0 0 8px; color: #666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Ditt ärende</p>
                  <p style="margin: 0 0 4px; color: #111; font-weight: 600;">${safeSubject}</p>
                  <p style="margin: 0; color: #555; font-size: 14px; line-height: 1.5;">${safeMessage}</p>
                </div>
                <p style="color: #888; font-size: 13px; line-height: 1.5;">
                  Om du har ytterligare frågor kan du svara direkt på detta mail eller kontakta oss på 
                  <a href="mailto:support@frilanshem.se" style="color: #111;">support@frilanshem.se</a>.
                </p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
                <p style="color: #aaa; font-size: 12px;">
                  Frilanshem – Din plattform för frilansare
                </p>
              </div>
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
