import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { Resend } from "https://esm.sh/resend@4.0.0";
import { escapeHtml } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

const darkEmailWrapper = (title: string, subtitle: string, bodyContent: string) => `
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
          <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">${title}</h1>
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">${subtitle}</p>
          ${bodyContent}
        </td></tr>
        <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
          <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
          <p style="margin: 0; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Din väg till rätt frilansare</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user?.email) throw new Error("Not authenticated");

    const { feedback, feedbackText } = await req.json();
    const email = userData.user.email;
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    const adminEmail = Deno.env.get("ADMIN_EMAIL") || "support@frilanshem.se";

    // Send farewell email to freelancer
    await resend.emails.send({
      from: "Frilanshem <noreply@frilanshem.se>",
      to: [email],
      subject: "Vi är ledsna att se dig gå – Frilanshem",
      html: darkEmailWrapper(
        "Vi är ledsna att se dig gå 😔",
        "Det var tråkigt att höra att du har valt att avsluta ditt abonnemang hos oss.",
        `
        <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">
          Vi vill tacka dig för den tid du har varit med oss på Frilanshem. Ditt abonnemang kommer att löpa ut vid slutet av din nuvarande betalningsperiod och du har tillgång till alla funktioner fram till dess.
        </p>

        <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
          <p style="margin: 0 0 12px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Bra att veta</p>
          <table cellpadding="0" cellspacing="0" style="width: 100%;">
            <tr><td style="padding: 8px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6; border-bottom: 1px solid #222;">
              Du kan när som helst återaktivera ditt abonnemang genom att logga in på din dashboard.
            </td></tr>
            <tr><td style="padding: 8px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6; border-bottom: 1px solid #222;">
              Din profil och dina uppgifter sparas och väntar på dig om du vill komma tillbaka.
            </td></tr>
            <tr><td style="padding: 8px 0; color: #a0a0a0; font-size: 14px; line-height: 1.6;">
              Har du frågor? Vi finns alltid här för att hjälpa dig.
            </td></tr>
          </table>
        </div>

        <div style="text-align: center; margin-bottom: 28px;">
          <a href="https://frilanshem.lovable.app/dashboard" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 36px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Återaktivera abonnemang →</a>
        </div>

        <p style="color: #666666; font-size: 12px; line-height: 1.6; margin: 0; text-align: center;">
          Kontakta oss på
          <a href="mailto:support@frilanshem.se" style="color: #ffffff; text-decoration: none; font-weight: 600;">support@frilanshem.se</a>
          om du har frågor.
        </p>
        `
      ),
    });

    // Send feedback to admin
    if (feedback || feedbackText) {
      const feedbackItems = (Array.isArray(feedback) ? feedback : [feedback])
        .filter(Boolean)
        .slice(0, 20)
        .map((f: unknown) => escapeHtml(String(f).slice(0, 200)));
      const feedbackListHtml = feedbackItems
        .map((f: string) => `<li style="color: #a0a0a0; padding: 4px 0;">${f}</li>`)
        .join("");
      const safeFeedbackText = feedbackText ? escapeHtml(String(feedbackText).slice(0, 2000)) : "";
      const safeEmail = escapeHtml(email);

      await resend.emails.send({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [adminEmail],
        subject: `Uppsägning feedback – ${email}`,
        html: darkEmailWrapper(
          "Uppsägning – Feedback",
          `Frilansaren ${safeEmail} har sagt upp sitt abonnemang.`,
          `
          <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
            <p style="margin: 0 0 12px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Anledningar</p>
            <ul style="margin: 0; padding-left: 20px;">${feedbackListHtml}</ul>
          </div>
          ${safeFeedbackText ? `
          <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px;">
            <p style="margin: 0 0 12px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Övrig kommentar</p>
            <p style="color: #a0a0a0; font-size: 14px; line-height: 1.6; margin: 0;">${safeFeedbackText}</p>
          </div>` : ""}
          `
        ),
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CANCELLATION-FEEDBACK] Error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
