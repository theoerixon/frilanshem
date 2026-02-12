import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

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
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                <div style="text-align: center; margin-bottom: 24px;">
                  <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
                  <h1 style="color: #1a1a1a; font-size: 24px; margin: 0;">Nytt prisförslag</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${safeRecipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  ${senderLabel} <strong>${safeSenderName}</strong> har skickat ett prisförslag för uppdraget 
                  <strong>"${safeAssignmentTitle}"</strong>.
                </p>
                
                <div style="background: #f8f9fa; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #666; font-size: 14px; margin: 0 0 8px 0;">Föreslagen summa</p>
                  <p style="color: #2563eb; font-size: 32px; font-weight: bold; margin: 0;">${formattedAmount}</p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  Du kan nu välja att acceptera förslaget eller ge ett motbud.
                </p>
                
                ${safeChatUrl ? `
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${safeChatUrl}" style="background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                    Öppna chatten
                  </a>
                </div>
                ` : ""}
                
                ${safeConversationCode ? `
                <p style="color: #666; font-size: 14px; text-align: center;">
                  Konversationskod: <strong style="font-family: monospace; background: #e5e7eb; padding: 4px 8px; border-radius: 4px;">${safeConversationCode}</strong>
                </p>
                ` : ""}
                
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
                
                <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                  Detta är ett automatiskt meddelande från Frilanshem.
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

    case "counter_offer":
      return {
        subject: `Motbud för "${safeAssignmentTitle}"`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                <div style="text-align: center; margin-bottom: 24px;">
                  <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
                  <h1 style="color: #1a1a1a; font-size: 24px; margin: 0;">Nytt motbud</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${safeRecipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  ${senderLabel} <strong>${safeSenderName}</strong> har skickat ett motbud för uppdraget 
                  <strong>"${safeAssignmentTitle}"</strong>.
                </p>
                
                <div style="background: #fef3c7; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #92400e; font-size: 14px; margin: 0 0 8px 0;">Nytt förslag</p>
                  <p style="color: #b45309; font-size: 32px; font-weight: bold; margin: 0;">${formattedAmount}</p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  Du kan acceptera detta förslag eller fortsätta förhandla.
                </p>
                
                ${safeChatUrl ? `
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${safeChatUrl}" style="background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                    Öppna chatten
                  </a>
                </div>
                ` : ""}
                
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
                
                <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                  Detta är ett automatiskt meddelande från Frilanshem.
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

    case "price_accepted":
      return {
        subject: `Prisförslag accepterat för "${safeAssignmentTitle}"`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                <div style="text-align: center; margin-bottom: 24px;">
                  <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
                  <h1 style="color: #16a34a; font-size: 24px; margin: 0;">✓ Pris accepterat</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${safeRecipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  ${senderLabel} <strong>${safeSenderName}</strong> har accepterat prisförslaget för uppdraget 
                  <strong>"${safeAssignmentTitle}"</strong>.
                </p>
                
                <div style="background: #dcfce7; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #166534; font-size: 14px; margin: 0 0 8px 0;">Avtalat belopp</p>
                  <p style="color: #15803d; font-size: 32px; font-weight: bold; margin: 0;">${formattedAmount}</p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  <strong>Nästa steg:</strong> Du behöver nu signera avtalet för att göra det bindande.
                </p>
                
                ${safeChatUrl ? `
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${safeChatUrl}" style="background: #16a34a; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                    Signera avtalet
                  </a>
                </div>
                ` : ""}
                
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
                
                <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                  Detta är ett automatiskt meddelande från Frilanshem.
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

    case "agreement_signed":
      return {
        subject: `🎉 Avtal signerat för "${safeAssignmentTitle}"`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                <div style="text-align: center; margin-bottom: 24px;">
                  <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
                  <h1 style="color: #16a34a; font-size: 24px; margin: 0;">🎉 Avtal signerat!</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${safeRecipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  Båda parter har nu signerat avtalet för uppdraget <strong>"${safeAssignmentTitle}"</strong>.
                </p>
                
                <div style="background: linear-gradient(135deg, #dcfce7, #bbf7d0); border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #166534; font-size: 14px; margin: 0 0 8px 0;">Avtalat belopp</p>
                  <p style="color: #15803d; font-size: 32px; font-weight: bold; margin: 0;">${formattedAmount}</p>
                  <p style="color: #166534; font-size: 14px; margin: 8px 0 0 0;">✓ Bindande avtal</p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  Arbetet kan nu påbörjas. Lycka till med uppdraget!
                </p>
                
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
                
                <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                  Detta är ett automatiskt meddelande från Frilanshem.
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

    default:
      return { subject: "Uppdatering", html: "<p>Du har fått en uppdatering.</p>" };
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
