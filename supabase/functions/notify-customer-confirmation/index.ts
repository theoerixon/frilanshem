import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface CustomerConfirmation {
  name: string;
  email: string;
  title: string;
  category: string;
  budget: string;
  timeline: string;
  description: string;
  requestId: string;
}

// HTML escape function to prevent XSS
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Validate email format
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && !email.includes('\n') && !email.includes('\r') && email.length <= 255;
}

const CATEGORY_LABELS: Record<string, string> = {
  webdev: "Webbutveckling",
  design: "Design & Grafik",
  marketing: "Marknadsföring",
  copywriting: "Copywriting & Text",
  video: "Video & Animation",
  photo: "Fotografi",
  consulting: "Konsulttjänster",
  other: "Övrigt",
};

const BUDGET_LABELS: Record<string, string> = {
  "5000": "Under 5 000 kr",
  "15000": "5 000 - 15 000 kr",
  "30000": "15 000 - 30 000 kr",
  "50000": "30 000 - 50 000 kr",
  "100000": "50 000 - 100 000 kr",
  "100000+": "Över 100 000 kr",
};

const TIMELINE_LABELS: Record<string, string> = {
  asap: "Så snart som möjligt",
  "1week": "Inom 1 vecka",
  "2weeks": "Inom 2 veckor",
  "1month": "Inom 1 månad",
  flexible: "Flexibelt",
};

const handler = async (req: Request): Promise<Response> => {
  console.log("notify-customer-confirmation function called");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: CustomerConfirmation = await req.json();
    console.log("Received confirmation data for:", data.email);

    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Resend API key not configured" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!isValidEmail(data.email)) {
      console.error("Invalid email format:", data.email);
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create Supabase client to generate conversation code
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Supabase credentials not configured");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Generate unique conversation code for this request
    let uniqueCode = "";
    try {
      const { data: codeData, error: codeError } = await supabase
        .rpc("create_request_conversation", {
          p_request_id: data.requestId,
          p_customer_email: data.email,
          p_customer_name: data.name,
        });

      if (codeError) {
        console.error("Error generating conversation code:", codeError);
        throw codeError;
      }

      if (codeData && codeData.length > 0) {
        uniqueCode = codeData[0].unique_code;
        console.log("Generated conversation code:", uniqueCode);
      }
    } catch (err) {
      console.error("Failed to generate conversation code:", err);
      // Continue without code if it fails
    }

    const safeName = escapeHtml(data.name.slice(0, 100));
    const safeTitle = escapeHtml(data.title.slice(0, 100));
    const categoryLabel = CATEGORY_LABELS[data.category] || data.category;
    const budgetLabel = BUDGET_LABELS[data.budget] || data.budget;
    const timelineLabel = TIMELINE_LABELS[data.timeline] || data.timeline;

    const codeSection = uniqueCode ? `
      <div style="background: linear-gradient(135deg, #d4a418 0%, #f0c850 100%); padding: 30px; border-radius: 12px; margin: 25px 0; text-align: center;">
        <h3 style="color: #000; font-size: 16px; margin: 0 0 10px; font-weight: 600;">Din unika uppföljningskod</h3>
        <p style="color: rgba(0,0,0,0.7); font-size: 14px; margin: 0 0 15px;">Använd denna kod för att följa din förfrågan på vår hemsida</p>
        <div style="background: rgba(255,255,255,0.95); border-radius: 8px; padding: 20px; display: inline-block; min-width: 200px;">
          <code style="font-family: 'Courier New', monospace; font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #000;">${uniqueCode}</code>
        </div>
        <p style="color: rgba(0,0,0,0.6); font-size: 12px; margin: 15px 0 0;">Klicka för att kopiera och spara koden</p>
      </div>
      
      <div style="background: #f8f4e8; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #d4a418;">
        <h4 style="color: #b8941a; margin: 0 0 10px; font-size: 14px;">Så använder du din kod</h4>
        <ol style="margin: 0; padding-left: 20px; color: #333;">
          <li style="margin-bottom: 8px;">Gå till <a href="https://frilanshem.lovable.app" style="color: #d4a418; text-decoration: underline;">frilanshem.lovable.app</a></li>
          <li style="margin-bottom: 8px;">Klicka på <strong>"Ange din kod"</strong> högst upp på sidan</li>
          <li style="margin-bottom: 8px;">Ange din kod för att se status på din förfrågan</li>
          <li style="margin-bottom: 0;">När en frilansare tar sig an ditt uppdrag kan du chatta direkt!</li>
        </ol>
      </div>
    ` : '';

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #d4a418 0%, #f0c850 100%); padding: 40px 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
          <h1 style="color: #000; margin: 0; font-size: 28px;">✓ Tack för din förfrågan!</h1>
          <p style="color: rgba(0,0,0,0.7); margin: 10px 0 0; font-size: 16px;">Vi har tagit emot ditt uppdrag</p>
        </div>
        
        <div style="background: white; padding: 40px 30px; border-radius: 0 0 12px 12px;">
          <p style="font-size: 16px; margin-top: 0;">Hej ${safeName}!</p>
          
          <p style="color: #666;">Vi har mottagit din förfrågan och börjar genast leta efter den perfekta frilansaren för ditt projekt.</p>
          
          ${codeSection}
          
          <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 25px 0;">
            <h3 style="color: #333; font-size: 16px; margin-top: 0; margin-bottom: 15px;">Din förfrågan</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; width: 120px;">Uppdrag:</td>
                <td style="padding: 8px 0; font-weight: 600;">${safeTitle}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">Kategori:</td>
                <td style="padding: 8px 0;">${escapeHtml(categoryLabel)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">Budget:</td>
                <td style="padding: 8px 0;">${escapeHtml(budgetLabel)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">Tidsram:</td>
                <td style="padding: 8px 0;">${escapeHtml(timelineLabel)}</td>
              </tr>
            </table>
          </div>
          
          <div style="background: #e8f5e9; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #16a34a;">
            <h4 style="color: #16a34a; margin: 0 0 10px; font-size: 14px;">Vad händer nu?</h4>
            <ol style="margin: 0; padding-left: 20px; color: #333;">
              <li style="margin-bottom: 8px;">Vi granskar din förfrågan och matchar dig med lämpliga frilansare</li>
              <li style="margin-bottom: 8px;">Du får ett mail när en frilansare tar sig an ditt uppdrag</li>
              <li style="margin-bottom: 8px;">Använd din kod ovan för att följa statusen och chatta</li>
              <li style="margin-bottom: 0;">Ni kommer överens om detaljer och påbörjar samarbetet</li>
            </ol>
          </div>
          
          <p style="color: #666; font-size: 14px;">Har du frågor? Svara på detta mail så hjälper vi dig!</p>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <a href="https://frilanshem.lovable.app" style="display: inline-block; background: linear-gradient(135deg, #d4a418 0%, #f0c850 100%); color: #000; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 14px;">
              Besök Frilanshem
            </a>
          </div>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          <p style="margin: 0;">© ${new Date().getFullYear()} Frilanshem. Alla rättigheter förbehållna.</p>
          <p style="margin: 5px 0 0;">Detta är ett automatiskt meddelande.</p>
        </div>
      </body>
      </html>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [data.email],
        subject: `✓ Din förfrågan har tagits emot${uniqueCode ? ` - Kod: ${uniqueCode}` : ""}`,
        html: emailHtml,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const emailResponse = await res.json();
    console.log("Customer confirmation email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse, code: uniqueCode }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-customer-confirmation function:", error);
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
