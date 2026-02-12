import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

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
    
    const emailHtml = isApproved ? `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #16a34a 0%, #22c55e 100%); color: white; padding: 40px 30px; border-radius: 12px 12px 0 0; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: #f8f9fa; padding: 40px 30px; border-radius: 0 0 12px 12px; }
          .info-box { background: white; padding: 25px; border-radius: 8px; margin-bottom: 25px; }
          .info-box h2 { margin: 0 0 15px; color: #1f2937; font-size: 18px; }
          .info-box p { margin: 0 0 10px; color: #6b7280; }
          .highlight { font-weight: 600; color: #1f2937; }
          .cta { text-align: center; margin: 30px 0; }
          .cta a { display: inline-block; background: #16a34a; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; }
          .footer { text-align: center; margin-top: 20px; color: #9ca3af; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
            <h1>🎉 Kunden har godkänt dig!</h1>
          </div>
          <div class="content">
            <div class="info-box">
              <h2>Grattis, ${safeName}!</h2>
              <p><span class="highlight">${safeCustomerName}</span> har godkänt dig för uppdraget:</p>
              <p><span class="highlight">"${safeTitle}"</span></p>
              <p style="margin-top: 20px;">Det innebär att ett bindande avtal nu uppstår mellan dig och kunden. Kontakta kunden för att diskutera detaljer och påbörja arbetet.</p>
            </div>

            <div class="cta">
              <a href="https://frilanshem.se/dashboard">Gå till Dashboard</a>
            </div>
            
            <div class="footer">
              <p>Lycka till med uppdraget!</p>
              <p>Detta är ett automatiskt meddelande från Frilanshem.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    ` : `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6b7280 0%, #9ca3af 100%); color: white; padding: 40px 30px; border-radius: 12px 12px 0 0; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: #f8f9fa; padding: 40px 30px; border-radius: 0 0 12px 12px; }
          .info-box { background: white; padding: 25px; border-radius: 8px; margin-bottom: 25px; }
          .info-box h2 { margin: 0 0 15px; color: #1f2937; font-size: 18px; }
          .info-box p { margin: 0 0 10px; color: #6b7280; }
          .highlight { font-weight: 600; color: #1f2937; }
          .reason-box { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin-top: 15px; border-radius: 0 8px 8px 0; }
          .reason-box p { margin: 0; color: #92400e; font-size: 14px; }
          .encouragement { background: #f0fdf4; border-radius: 8px; padding: 20px; margin-top: 20px; text-align: center; }
          .encouragement p { margin: 0; color: #166534; }
          .cta { text-align: center; margin: 30px 0; }
          .cta a { display: inline-block; background: #1f2937; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; }
          .footer { text-align: center; margin-top: 20px; color: #9ca3af; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
            <h1>Uppdragsuppdatering</h1>
          </div>
          <div class="content">
            <div class="info-box">
              <h2>Hej ${safeName},</h2>
              <p>Tyvärr har <span class="highlight">${safeCustomerName}</span> valt att gå vidare med en annan frilansare för uppdraget:</p>
              <p><span class="highlight">"${safeTitle}"</span></p>
              ${safeReason ? `
              <div class="reason-box">
                <p><strong>Kundens meddelande:</strong> ${safeReason}</p>
              </div>
              ` : ''}
              <div class="encouragement">
                <p>💪 Oroa dig inte – nya uppdrag kommer in regelbundet!</p>
              </div>
            </div>

            <div class="cta">
              <a href="https://frilanshem.se/dashboard">Se nya uppdrag</a>
            </div>
            
            <div class="footer">
              <p>Fortsätt kämpa – rätt uppdrag väntar!</p>
              <p>Detta är ett automatiskt meddelande från Frilanshem.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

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
