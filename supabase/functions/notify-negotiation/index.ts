import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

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

const formatAmount = (amount: number): string => {
  return new Intl.NumberFormat("sv-SE", { style: "currency", currency: "SEK" }).format(amount);
};

const getEmailContent = (data: NegotiationNotification): { subject: string; html: string } => {
  const { type, recipientName, senderName, senderType, amount, assignmentTitle, conversationCode, chatUrl } = data;
  const formattedAmount = formatAmount(amount);
  const senderLabel = senderType === "customer" ? "Kunden" : "Frilansaren";

  switch (type) {
    case "price_proposed":
      return {
        subject: `Nytt prisförslag för "${assignmentTitle}"`,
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
                  <h1 style="color: #1a1a1a; font-size: 24px; margin: 0;">Nytt prisförslag</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${recipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  ${senderLabel} <strong>${senderName}</strong> har skickat ett prisförslag för uppdraget 
                  <strong>"${assignmentTitle}"</strong>.
                </p>
                
                <div style="background: #f8f9fa; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #666; font-size: 14px; margin: 0 0 8px 0;">Föreslagen summa</p>
                  <p style="color: #2563eb; font-size: 32px; font-weight: bold; margin: 0;">${formattedAmount}</p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  Du kan nu välja att acceptera förslaget eller ge ett motbud.
                </p>
                
                ${chatUrl ? `
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${chatUrl}" style="background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                    Öppna chatten
                  </a>
                </div>
                ` : ""}
                
                ${conversationCode ? `
                <p style="color: #666; font-size: 14px; text-align: center;">
                  Konversationskod: <strong style="font-family: monospace; background: #e5e7eb; padding: 4px 8px; border-radius: 4px;">${conversationCode}</strong>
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
        subject: `Motbud för "${assignmentTitle}"`,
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
                  <h1 style="color: #1a1a1a; font-size: 24px; margin: 0;">Nytt motbud</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${recipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  ${senderLabel} <strong>${senderName}</strong> har skickat ett motbud för uppdraget 
                  <strong>"${assignmentTitle}"</strong>.
                </p>
                
                <div style="background: #fef3c7; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #92400e; font-size: 14px; margin: 0 0 8px 0;">Nytt förslag</p>
                  <p style="color: #b45309; font-size: 32px; font-weight: bold; margin: 0;">${formattedAmount}</p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  Du kan acceptera detta förslag eller fortsätta förhandla.
                </p>
                
                ${chatUrl ? `
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${chatUrl}" style="background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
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
        subject: `Prisförslag accepterat för "${assignmentTitle}"`,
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
                  <h1 style="color: #16a34a; font-size: 24px; margin: 0;">✓ Pris accepterat</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${recipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  ${senderLabel} <strong>${senderName}</strong> har accepterat prisförslaget för uppdraget 
                  <strong>"${assignmentTitle}"</strong>.
                </p>
                
                <div style="background: #dcfce7; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #166534; font-size: 14px; margin: 0 0 8px 0;">Avtalat belopp</p>
                  <p style="color: #15803d; font-size: 32px; font-weight: bold; margin: 0;">${formattedAmount}</p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  <strong>Nästa steg:</strong> Du behöver nu signera avtalet för att göra det bindande.
                </p>
                
                ${chatUrl ? `
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${chatUrl}" style="background: #16a34a; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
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
        subject: `🎉 Avtal signerat för "${assignmentTitle}"`,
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
                  <h1 style="color: #16a34a; font-size: 24px; margin: 0;">🎉 Avtal signerat!</h1>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">Hej ${recipientName}!</p>
                
                <p style="color: #333; font-size: 16px; line-height: 1.6;">
                  Båda parter har nu signerat avtalet för uppdraget <strong>"${assignmentTitle}"</strong>.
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
        from: "Frilanshem <noreply@frilanshem.lovable.app>",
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
