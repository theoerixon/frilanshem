import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NewRequestNotification {
  name: string;
  email: string;
  phone: string;
  company?: string;
  category: string;
  title: string;
  description: string;
  budget: string;
  timeline: string;
}

// Simple in-memory rate limiter (resets on function cold start)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 5;

function getRateLimitKey(req: Request): string {
  // Use IP from headers or fall back to a generic key
  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  return forwarded?.split(",")[0]?.trim() || realIp || "unknown";
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  record.count++;
  return false;
}

// HTML escape function to prevent XSS in emails
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Email validation
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && !email.includes('\n') && !email.includes('\r') && email.length <= 255;
}

// Phone validation (basic)
function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[+]?[\d\s\-()]{6,20}$/;
  return phoneRegex.test(phone);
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
  console.log("notify-admin-new-request function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Rate limiting check
    const rateLimitKey = getRateLimitKey(req);
    if (isRateLimited(rateLimitKey)) {
      console.warn(`Rate limit exceeded for: ${rateLimitKey}`);
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const data: NewRequestNotification = await req.json();

    // Validate required fields
    if (!data.name || !data.email || !data.phone || !data.title || !data.description) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate email format
    if (!isValidEmail(data.email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate phone format
    if (!isValidPhone(data.phone)) {
      return new Response(
        JSON.stringify({ error: "Invalid phone format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Received request data:", { name: data.name, email: data.email, title: data.title });

    const adminEmail = Deno.env.get("ADMIN_EMAIL");
    if (!adminEmail) {
      console.error("ADMIN_EMAIL not configured");
      return new Response(
        JSON.stringify({ error: "Admin email not configured" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "Resend API key not configured" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const categoryLabel = CATEGORY_LABELS[data.category] || data.category;
    const budgetLabel = BUDGET_LABELS[data.budget] || data.budget;
    const timelineLabel = TIMELINE_LABELS[data.timeline] || data.timeline;

    // Escape all user input and limit lengths
    const safeName = escapeHtml(data.name.slice(0, 100));
    const safeEmail = escapeHtml(data.email.slice(0, 255));
    const safePhone = escapeHtml(data.phone.slice(0, 30));
    const safeCompany = data.company ? escapeHtml(data.company.slice(0, 100)) : null;
    const safeTitle = escapeHtml(data.title.slice(0, 200));
    const safeDescription = escapeHtml(data.description.slice(0, 5000));

    const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";
    const emailHtml = `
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
                <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">🆕 Ny kundförfrågan</h1>
                <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">${safeTitle}</p>
                
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
                  <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Kontaktuppgifter</p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%; margin-top: 12px;">
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px; width: 80px;">Namn:</td><td style="padding: 6px 0; color: #ffffff; font-size: 14px; font-weight: 600;">${safeName}</td></tr>
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">E-post:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${safeEmail}</td></tr>
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">Telefon:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${safePhone}</td></tr>
                    ${safeCompany ? `<tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">Företag:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${safeCompany}</td></tr>` : ''}
                  </table>
                </div>
                
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
                  <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Uppdragsdetaljer</p>
                  <table cellpadding="0" cellspacing="0" style="width: 100%; margin-top: 12px;">
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px; width: 80px;">Kategori:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${escapeHtml(categoryLabel)}</td></tr>
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">Budget:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${escapeHtml(budgetLabel)}</td></tr>
                    <tr><td style="padding: 6px 0; color: #888888; font-size: 14px;">Tidsram:</td><td style="padding: 6px 0; color: #a0a0a0; font-size: 14px;">${escapeHtml(timelineLabel)}</td></tr>
                  </table>
                  <p style="margin: 16px 0 0; color: #a0a0a0; font-size: 14px; line-height: 1.6; border-top: 1px solid #2a2a2a; padding-top: 16px;">${safeDescription}</p>
                </div>
                
                <div style="text-align: center;">
                  <a href="https://frilanshem.lovable.app/admin" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Öppna adminpanelen →</a>
                </div>
              </td></tr>
              <tr><td style="background: #000000; border-radius: 0 0 16px 16px; padding: 24px 32px; text-align: center; border-top: 1px solid #222;">
                <p style="margin: 0 0 4px; color: #ffffff; font-size: 14px; font-weight: 600;">Frilanshem</p>
                <p style="margin: 0; color: #666666; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">Admin-notifiering</p>
              </td></tr>
            </table>
          </td></tr>
        </table>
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
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [adminEmail],
        subject: `🆕 Ny förfrågan: ${safeTitle.slice(0, 50)}`,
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

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-admin-new-request function:", error);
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
