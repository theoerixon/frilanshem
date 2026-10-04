import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { getAuthUser, unauthorized } from "../_shared/auth.ts";
import { premiumEmail } from "../_shared/premium-email.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .replace(/[\r\n]/g, "");
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && !email.includes("\n") && !email.includes("\r") && email.length <= 255;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Only an authenticated user can trigger a welcome email, and it is always
    // sent to that user's own address (prevents using this as an email relay).
    const authUser = await getAuthUser(req);
    if (!authUser?.email) {
      return unauthorized(corsHeaders);
    }

    const { name } = await req.json();
    const email = authUser.email;

    if (!name || !email) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!isValidEmail(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const safeName = escapeHtml(name.slice(0, 100));
    const firstName = safeName.split(" ")[0];

    const emailHtml = premiumEmail(
      `Välkommen, ${firstName}!`,
      "Tack för att du verifierat din e-postadress. Ditt konto hos Frilanshem är nu aktiverat.",
      `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:#1c1c1e;border:1px solid #38383a;border-radius:12px;"><tr><td style="padding:20px 22px;">
<p style="margin:0 0 10px;color:#8e8e93;font-size:11px;font-weight:650;letter-spacing:1.2px;text-transform:uppercase;">Nästa steg</p>
<p style="margin:0 0 6px;color:#b8b8bd;font-size:14px;line-height:1.6;">1. Välj ett abonnemang som passar dig</p>
<p style="margin:0 0 6px;color:#b8b8bd;font-size:14px;line-height:1.6;">2. Komplettera din profil med bio och profilbild</p>
<p style="margin:0;color:#b8b8bd;font-size:14px;line-height:1.6;">3. Börja ta emot uppdrag direkt</p>
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr><td align="center">
<a href="https://frilanshem.se/frilansare/logga-in?mode=plan-selection" style="display:inline-block;background:#f5f5f7;color:#000000;padding:14px 34px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px;">Välj abonnemang</a>
</td></tr></table>
<p style="margin:0;color:#9a9a9f;font-size:13px;line-height:1.65;text-align:center;">Vi är glada att ha dig ombord. Hör av dig om du undrar något!</p>`
    );

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [email],
        subject: "Välkommen till Frilanshem – Ditt konto är verifierat! 🎉",
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const emailResponse = await res.json();
    console.log("Welcome email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-welcome-email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
