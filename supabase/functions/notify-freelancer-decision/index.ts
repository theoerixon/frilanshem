import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { isInternalRequest, forbidden } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface DecisionRequest {
  freelancerId: string;
  customerName: string;
  assignmentTitle: string;
  decision: "approved" | "declined";
  reason?: string;
}

// HTML escape function to prevent XSS in emails
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/[\r\n]/g, '');
}

const handler = async (req: Request): Promise<Response> => {
  console.log("notify-freelancer-decision function called");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    if (!isInternalRequest(req)) {
      console.warn("Rejected non-internal call");
      return forbidden(corsHeaders);
    }

    const { freelancerId, customerName, assignmentTitle, decision, reason }: DecisionRequest = await req.json();
    
    if (!freelancerId || !customerName || !assignmentTitle || !decision) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get freelancer details
    const { data: freelancer, error: freelancerError } = await supabaseAdmin
      .from('freelancer_profiles')
      .select('full_name, email')
      .eq('id', freelancerId)
      .single();

    if (freelancerError || !freelancer) {
      console.error("Freelancer not found:", freelancerError);
      return new Response(
        JSON.stringify({ error: 'Freelancer not found' }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const safeName = escapeHtml(freelancer.full_name);
    const safeCustomerName = escapeHtml(customerName);
    const safeTitle = escapeHtml(assignmentTitle);
    const safeReason = reason ? escapeHtml(reason) : null;

    console.log(`Sending ${decision} notification to: ${safeName} (${freelancer.email})`);

    const isApproved = decision === "approved";
    
    const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";
    
    const darkEmailWrapper = (title: string, bodyContent: string) => `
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
      </html>
    `;
    
    const emailHtml = isApproved ? darkEmailWrapper("🎉 Kunden har godkänt dig!", `
      <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
        Grattis <strong style="color: #ffffff;">${safeName}</strong>! <strong style="color: #ffffff;">${safeCustomerName}</strong> har godkänt dig för uppdraget.
      </p>
      <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Uppdrag</p>
        <p style="margin: 0 0 12px; color: #ffffff; font-size: 16px; font-weight: 600;">"${safeTitle}"</p>
        <p style="margin: 0; color: #a0a0a0; font-size: 14px;">Ett bindande avtal har nu uppstått. Kontakta kunden för att diskutera detaljer och påbörja arbetet.</p>
      </div>
      <div style="text-align: center;">
        <a href="https://frilanshem.lovable.app/dashboard" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Gå till Dashboard →</a>
      </div>
    `) : darkEmailWrapper("Uppdragsuppdatering", `
      <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
        Hej <strong style="color: #ffffff;">${safeName}</strong>, tyvärr har <strong style="color: #ffffff;">${safeCustomerName}</strong> valt att gå vidare med en annan frilansare för uppdraget.
      </p>
      <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Uppdrag</p>
        <p style="margin: 0; color: #ffffff; font-size: 16px; font-weight: 600;">"${safeTitle}"</p>
        ${safeReason ? `<p style="margin: 12px 0 0; color: #a0a0a0; font-size: 14px; border-top: 1px solid #2a2a2a; padding-top: 12px;"><strong style="color: #ffffff;">Kundens meddelande:</strong> ${safeReason}</p>` : ''}
      </div>
      <p style="color: #a0a0a0; font-size: 14px; margin: 0 0 24px;">💪 Oroa dig inte – nya uppdrag kommer in regelbundet!</p>
      <div style="text-align: center;">
        <a href="https://frilanshem.lovable.app/dashboard" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Se nya uppdrag →</a>
      </div>
    `);

    const subject = isApproved 
      ? `🎉 Kunden har godkänt dig för "${safeTitle}"`
      : `Uppdatering om uppdraget "${safeTitle}"`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [freelancer.email],
        subject,
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const emailResponse = await res.json();
    console.log(`${decision} notification email sent successfully:`, emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-freelancer-decision function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
