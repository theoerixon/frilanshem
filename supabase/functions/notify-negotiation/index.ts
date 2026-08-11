import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { isInternalRequest, forbidden } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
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
          <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 24px; font-weight: 700;">${title}</h1>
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

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NegotiationNotification {
  type: "price_proposed" | "price_accepted" | "counter_offer" | "agreement_signed";
  recipientEmail: string;
  recipientName: string;
  senderName: string;
  senderType: "customer" | "freelancer";
  amount: number;
  assignmentTitle: string;
  conversationCode?: string;
  chatUrl?: string;
}

// Simple in-memory rate limiter per conversation code
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_NOTIFICATIONS_PER_WINDOW = 20;

function isRateLimited(conversationCode: string): boolean {
  if (!conversationCode) return false;
  
  const now = Date.now();
  const record = rateLimitMap.get(conversationCode);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(conversationCode, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (record.count >= MAX_NOTIFICATIONS_PER_WINDOW) {
    return true;
  }

  record.count++;
  return false;
}

// Email validation
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && !email.includes('\n') && !email.includes('\r') && email.length <= 255;
}

// HTML escape
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const formatAmount = (amount: number): string => {
  return new Intl.NumberFormat("sv-SE", { style: "currency", currency: "SEK" }).format(amount);
};

const getEmailContent = (data: NegotiationNotification): { subject: string; html: string } => {
  const { type, recipientName, senderName, senderType, amount, assignmentTitle, conversationCode, chatUrl } = data;
  const formattedAmount = formatAmount(amount);
  const senderLabel = senderType === "customer" ? "Kunden" : "Frilansaren";

  // Escape user-provided content
  const safeRecipientName = escapeHtml(recipientName.slice(0, 100));
  const safeSenderName = escapeHtml(senderName.slice(0, 100));
  const safeAssignmentTitle = escapeHtml(assignmentTitle.slice(0, 200));
  const safeConversationCode = conversationCode ? escapeHtml(conversationCode.slice(0, 20)) : null;
  // Validate and sanitize chatUrl
  const safeChatUrl = chatUrl && chatUrl.startsWith('https://frilanshem.lovable.app/') ? chatUrl : null;

  switch (type) {
    case "price_proposed":
      return {
        subject: `Nytt prisförslag för "${safeAssignmentTitle}"`,
        html: darkEmailWrapper("Nytt prisförslag", `
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">
            Hej <strong style="color: #ffffff;">${safeRecipientName}</strong>! ${senderLabel} <strong style="color: #ffffff;">${safeSenderName}</strong> har skickat ett prisförslag för uppdraget <strong style="color: #ffffff;">"${safeAssignmentTitle}"</strong>.
          </p>
          <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px;">
            <p style="margin: 0 0 8px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Föreslagen summa</p>
            <p style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 800;">${formattedAmount}</p>
          </div>
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">Du kan nu välja att acceptera förslaget eller ge ett motbud.</p>
          ${safeChatUrl ? `<div style="text-align: center; margin-bottom: 24px;"><a href="${safeChatUrl}" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Öppna chatten →</a></div>` : ""}
          ${safeConversationCode ? `<p style="color: #666; font-size: 13px; text-align: center;">Konversationskod: <strong style="font-family: monospace; background: #1a1a1a; padding: 4px 10px; border-radius: 6px; color: #ffffff; border: 1px solid #333;">${safeConversationCode}</strong></p>` : ""}
        `),
      };

    case "counter_offer":
      return {
        subject: `Motbud för "${safeAssignmentTitle}"`,
        html: darkEmailWrapper("Nytt motbud", `
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">
            Hej <strong style="color: #ffffff;">${safeRecipientName}</strong>! ${senderLabel} <strong style="color: #ffffff;">${safeSenderName}</strong> har skickat ett motbud för uppdraget <strong style="color: #ffffff;">"${safeAssignmentTitle}"</strong>.
          </p>
          <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px;">
            <p style="margin: 0 0 8px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Nytt förslag</p>
            <p style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 800;">${formattedAmount}</p>
          </div>
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">Du kan acceptera detta förslag eller fortsätta förhandla.</p>
          ${safeChatUrl ? `<div style="text-align: center; margin-bottom: 24px;"><a href="${safeChatUrl}" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Öppna chatten →</a></div>` : ""}
        `),
      };

    case "price_accepted":
      return {
        subject: `Prisförslag accepterat för "${safeAssignmentTitle}"`,
        html: darkEmailWrapper("✓ Pris accepterat", `
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">
            Hej <strong style="color: #ffffff;">${safeRecipientName}</strong>! ${senderLabel} <strong style="color: #ffffff;">${safeSenderName}</strong> har accepterat prisförslaget för uppdraget <strong style="color: #ffffff;">"${safeAssignmentTitle}"</strong>.
          </p>
          <div style="background: #0a1a0a; border: 1px solid #1a3a1a; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px;">
            <p style="margin: 0 0 8px; color: #66aa66; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Avtalat belopp</p>
            <p style="margin: 0; color: #88dd88; font-size: 32px; font-weight: 800;">${formattedAmount}</p>
          </div>
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;"><strong style="color: #ffffff;">Nästa steg:</strong> Du behöver nu signera avtalet för att göra det bindande.</p>
          ${safeChatUrl ? `<div style="text-align: center; margin-bottom: 24px;"><a href="${safeChatUrl}" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Signera avtalet →</a></div>` : ""}
        `),
      };

    case "agreement_signed":
      return {
        subject: `Avtal signerat för "${safeAssignmentTitle}"`,
        html: darkEmailWrapper("Avtal signerat!", `
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">
            Hej <strong style="color: #ffffff;">${safeRecipientName}</strong>! Båda parter har nu signerat avtalet för uppdraget <strong style="color: #ffffff;">"${safeAssignmentTitle}"</strong>.
          </p>
          <div style="background: #0a1a0a; border: 1px solid #1a3a1a; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px;">
            <p style="margin: 0 0 8px; color: #66aa66; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Avtalat belopp</p>
            <p style="margin: 0 0 8px; color: #88dd88; font-size: 32px; font-weight: 800;">${formattedAmount}</p>
            <p style="margin: 0; color: #66aa66; font-size: 13px; font-weight: 600;">✓ Bindande avtal</p>
          </div>
          <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0;">Arbetet kan nu påbörjas. Lycka till med uppdraget!</p>
        `),
      };

    default:
      return { subject: "Uppdatering", html: darkEmailWrapper("Uppdatering", `<p style="color: #a0a0a0;">Du har fått en uppdatering.</p>`) };
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY is not set");
      return new Response(
        JSON.stringify({ error: "Email service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!isInternalRequest(req)) {
      console.warn("Rejected non-internal call");
      return forbidden(corsHeaders);
    }

    const data: NegotiationNotification = await req.json();

    // Validate required fields
    if (!data.type || !data.recipientEmail || !data.recipientName || !data.senderName || 
        !data.senderType || data.amount === undefined || !data.assignmentTitle) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email
    if (!isValidEmail(data.recipientEmail)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate type
    const validTypes = ["price_proposed", "price_accepted", "counter_offer", "agreement_signed"];
    if (!validTypes.includes(data.type)) {
      return new Response(
        JSON.stringify({ error: "Invalid notification type" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate senderType
    if (!["customer", "freelancer"].includes(data.senderType)) {
      return new Response(
        JSON.stringify({ error: "Invalid sender type" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate amount
    if (typeof data.amount !== "number" || data.amount < 0 || data.amount > 100000000) {
      return new Response(
        JSON.stringify({ error: "Invalid amount" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Rate limiting per conversation
    if (data.conversationCode && isRateLimited(data.conversationCode)) {
      console.warn(`Rate limit exceeded for conversation: ${data.conversationCode}`);
      return new Response(
        JSON.stringify({ error: "Too many notifications. Please try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If conversation code is provided, validate it exists
    if (data.conversationCode) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      
      if (supabaseUrl && supabaseServiceKey) {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { data: conversation, error } = await supabase
          .rpc("get_conversation_by_code", { p_code: data.conversationCode });
        
        if (error || !conversation || conversation.length === 0) {
          console.warn("Invalid conversation code:", data.conversationCode);
          return new Response(
            JSON.stringify({ error: "Invalid conversation code" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    console.log("Sending negotiation notification:", {
      type: data.type,
      to: data.recipientEmail,
      assignment: data.assignmentTitle,
    });

    const { subject, html } = getEmailContent(data);

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frilanshem <noreply@frilanshem.se>",
        to: [data.recipientEmail],
        subject,
        html,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const result = await emailResponse.json();
    console.log("Email sent successfully:", result);

    return new Response(
      JSON.stringify({ success: true, id: result.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error sending notification:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
