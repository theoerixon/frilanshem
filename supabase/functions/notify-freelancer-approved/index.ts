import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ApprovalRequest {
  freelancerName: string;
  freelancerEmail: string;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("notify-freelancer-approved function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { freelancerName, freelancerEmail }: ApprovalRequest = await req.json();
    
    console.log(`Sending approval notification to: ${freelancerName} (${freelancerEmail})`);

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #16a34a 0%, #22c55e 100%); color: white; padding: 40px 30px; border-radius: 12px 12px 0 0; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .header p { margin: 10px 0 0; opacity: 0.9; font-size: 16px; }
          .content { background: #f8f9fa; padding: 40px 30px; border-radius: 0 0 12px 12px; }
          .welcome-box { background: white; padding: 25px; border-radius: 8px; margin-bottom: 25px; text-align: center; }
          .welcome-box h2 { margin: 0 0 10px; color: #1f2937; font-size: 20px; }
          .welcome-box p { margin: 0; color: #6b7280; }
          .features { background: white; padding: 25px; border-radius: 8px; margin-bottom: 25px; }
          .features h3 { margin: 0 0 15px; color: #1f2937; font-size: 16px; }
          .feature-item { display: flex; align-items: center; margin-bottom: 12px; }
          .feature-icon { width: 24px; height: 24px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px; color: #16a34a; font-size: 14px; }
          .feature-text { color: #4b5563; font-size: 14px; }
          .cta { text-align: center; margin: 30px 0; }
          .cta a { display: inline-block; background: #16a34a; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; }
          .footer { text-align: center; margin-top: 20px; color: #9ca3af; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Grattis, ${freelancerName}!</h1>
            <p>Ditt konto har blivit godkänt</p>
          </div>
          <div class="content">
            <div class="welcome-box">
              <h2>Välkommen till Frilanshem!</h2>
              <p>Du är nu en verifierad frilansare och kan börja ta emot uppdrag.</p>
            </div>
            
            <div class="features">
              <h3>Vad händer nu?</h3>
              <div class="feature-item">
                <div class="feature-icon">✓</div>
                <div class="feature-text">Du kan nu se och acceptera uppdrag som matchar dina kategorier</div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">✓</div>
                <div class="feature-text">Lägg till projekt i din portfolio för att stärka din profil</div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">✓</div>
                <div class="feature-text">Uppdatera din profilbild för ett professionellt intryck</div>
              </div>
            </div>

            <div class="cta">
              <a href="https://frilanshem.se/dashboard">Gå till Dashboard</a>
            </div>
            
            <div class="footer">
              <p>Har du frågor? Kontakta oss via hemsidan.</p>
              <p>Detta är ett automatiskt meddelande från Frilanshem.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email using Resend API
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <onboarding@resend.dev>",
        to: [freelancerEmail],
        subject: "🎉 Ditt konto har godkänts - Välkommen till Frilanshem!",
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const emailResponse = await res.json();
    console.log("Approval notification email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in notify-freelancer-approved function:", error);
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
