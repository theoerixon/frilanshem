import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { Resend } from "https://esm.sh/resend@2.0.0";

const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SendCodeRequest {
  assignmentId: string;
  freelancerId: string;
  customerEmail: string;
  customerName: string;
  assignmentTitle: string;
  freelancerName: string;
  freelancerAvatar?: string;
  freelancerBio?: string;
  freelancerEmail?: string;
  freelancerPhone?: string;
}

const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255 && !email.includes('\n') && !email.includes('\r');
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getUser(token);
    
    if (claimsError || !claimsData.user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body: SendCodeRequest = await req.json();
    const { assignmentId, freelancerId, customerEmail, customerName, assignmentTitle, freelancerName, freelancerAvatar, freelancerBio, freelancerEmail, freelancerPhone } = body;

    if (!assignmentId || !freelancerId || !customerEmail || !customerName) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: profileData, error: profileError } = await supabase
      .from("freelancer_profiles")
      .select("id")
      .eq("user_id", claimsData.user.id)
      .single();

    if (profileError || !profileData || profileData.id !== freelancerId) {
      return new Response(
        JSON.stringify({ error: "Forbidden: Not your profile" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: assignmentData, error: assignmentError } = await supabase
      .from("assignments")
      .select("assigned_freelancer_id, status")
      .eq("id", assignmentId)
      .single();

    if (assignmentError || !assignmentData || 
        assignmentData.assigned_freelancer_id !== freelancerId ||
        assignmentData.status !== "accepted") {
      return new Response(
        JSON.stringify({ error: "Forbidden: Assignment not assigned to you" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!isValidEmail(customerEmail)) {
      return new Response(
        JSON.stringify({ error: "Invalid email" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const serviceSupabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: convData, error: convError } = await serviceSupabase.rpc(
      "create_conversation_for_assignment",
      {
        p_assignment_id: assignmentId,
        p_freelancer_id: freelancerId,
        p_customer_email: customerEmail,
        p_customer_name: customerName,
      }
    );

    if (convError || !convData || convData.length === 0) {
      console.error("Error creating conversation:", convError);
      return new Response(
        JSON.stringify({ error: "Failed to create conversation" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const conversationCode = convData[0].unique_code;

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    
    const safeCustomerName = escapeHtml(customerName.slice(0, 100));
    const safeAssignmentTitle = escapeHtml(assignmentTitle.slice(0, 200));
    const safeFreelancerName = escapeHtml(freelancerName.slice(0, 100));
    const safeFreelancerBio = freelancerBio ? escapeHtml(freelancerBio.slice(0, 300)) : null;
    const safeFreelancerEmail = freelancerEmail ? escapeHtml(freelancerEmail.slice(0, 100)) : null;
    const safeFreelancerPhone = freelancerPhone ? escapeHtml(freelancerPhone.slice(0, 20)) : null;

    const avatarSection = freelancerAvatar 
      ? `<img src="${freelancerAvatar}" alt="${safeFreelancerName}" style="width: 64px; height: 64px; border-radius: 12px; object-fit: cover; border: 2px solid #333;" />`
      : `<div style="width: 64px; height: 64px; border-radius: 12px; background: #222; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: bold; color: #ffffff; text-align: center; line-height: 64px;">${safeFreelancerName.charAt(0).toUpperCase()}</div>`;

    const contactParts = [];
    if (safeFreelancerEmail) contactParts.push(safeFreelancerEmail);
    if (safeFreelancerPhone) contactParts.push(safeFreelancerPhone);

    // Email to customer - freelancer has accepted
    const customerHtml = `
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
                <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">Din frilansare har accepterat!</h1>
                <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                  Hej <strong style="color: #ffffff;">${safeCustomerName}</strong>, grattis! Du är ett steg närmare att få ditt uppdrag utfört.
                </p>
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <table cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr>
                      <td style="width: 64px; vertical-align: top;">${avatarSection}</td>
                      <td style="padding-left: 16px; vertical-align: top;">
                        <p style="margin: 0 0 4px; color: #ffffff; font-size: 18px; font-weight: 700;">${safeFreelancerName}</p>
                        <p style="margin: 0; color: #22c55e; font-size: 12px; font-weight: 600;">✓ Verifierad frilansare</p>
                        ${contactParts.length > 0 ? `<p style="margin: 8px 0 0; color: #888888; font-size: 13px;">${contactParts.join(' · ')}</p>` : ''}
                      </td>
                    </tr>
                  </table>
                  ${safeFreelancerBio ? `<p style="margin: 16px 0 0; color: #a0a0a0; font-size: 14px; line-height: 1.5; font-style: italic; border-top: 1px solid #2a2a2a; padding-top: 16px;">"${safeFreelancerBio}"</p>` : ''}
                </div>
                <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                  <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Ditt uppdrag</p>
                  <p style="margin: 0; color: #ffffff; font-size: 16px; font-weight: 600;">${safeAssignmentTitle}</p>
                </div>
                <div style="background: #151515; border: 2px solid #333; border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 28px;">
                  <p style="margin: 0 0 8px; color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Din unika konversationskod</p>
                  <p style="margin: 0; color: #ffffff; font-size: 36px; font-weight: 800; letter-spacing: 6px; font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;">${conversationCode}</p>
                </div>
                <p style="color: #ffffff; font-size: 15px; font-weight: 600; margin: 0 0 16px;">Så här kommer du igång:</p>
                <table cellpadding="0" cellspacing="0" style="width: 100%; margin-bottom: 24px;">
                  <tr><td style="padding: 8px 0; vertical-align: top; width: 28px;"><div style="width: 24px; height: 24px; background: #ffffff; color: #000000; border-radius: 50%; text-align: center; line-height: 24px; font-weight: 700; font-size: 13px;">1</div></td><td style="padding: 8px 0 8px 12px; color: #a0a0a0; font-size: 14px;">Gå till <a href="https://frilanshem.lovable.app" style="color: #ffffff; text-decoration: none; font-weight: 600;">frilanshem.lovable.app</a></td></tr>
                  <tr><td style="padding: 8px 0; vertical-align: top; width: 28px;"><div style="width: 24px; height: 24px; background: #ffffff; color: #000000; border-radius: 50%; text-align: center; line-height: 24px; font-weight: 700; font-size: 13px;">2</div></td><td style="padding: 8px 0 8px 12px; color: #a0a0a0; font-size: 14px;">Klicka på chattikonen längst ner till höger</td></tr>
                  <tr><td style="padding: 8px 0; vertical-align: top; width: 28px;"><div style="width: 24px; height: 24px; background: #ffffff; color: #000000; border-radius: 50%; text-align: center; line-height: 24px; font-weight: 700; font-size: 13px;">3</div></td><td style="padding: 8px 0 8px 12px; color: #a0a0a0; font-size: 14px;">Skriv in din kod och börja diskutera uppdraget</td></tr>
                </table>
                <div style="text-align: center; margin-bottom: 24px;">
                  <a href="https://frilanshem.lovable.app" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Starta konversationen →</a>
                </div>
                <div style="background: #1a1a0a; border: 1px solid #333300; border-radius: 8px; padding: 14px 18px;">
                  <p style="margin: 0; color: #cccc88; font-size: 13px;">⚠️ <strong>Viktigt:</strong> Spara denna kod! Du behöver den för att fortsätta konversationen med din frilansare.</p>
                </div>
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

    const { error: emailError } = await resend.emails.send({
      from: "Frilanshem <noreply@frilanshem.se>",
      to: [customerEmail],
      subject: `Din frilansare har accepterat - Kod: ${conversationCode}`,
      html: customerHtml,
    });

    if (emailError) {
      console.error("Customer email send error:", emailError);
    }

    // Email to freelancer - confirmation of acceptance with customer contact info
    if (freelancerEmail && isValidEmail(freelancerEmail)) {
      const safeCustomerEmail = escapeHtml(customerEmail.slice(0, 100));
      
      const freelancerHtml = `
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
                  <h1 style="font-size: 24px; color: #ffffff; margin: 0 0 8px; font-weight: 700;">🎉 Du har accepterat ett uppdrag!</h1>
                  <p style="color: #a0a0a0; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                    Hej <strong style="color: #ffffff;">${safeFreelancerName}</strong>, du har nu tagit dig an ett nytt uppdrag. Kontakta kunden för att påbörja samarbetet.
                  </p>
                  <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                    <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Uppdrag</p>
                    <p style="margin: 0 0 12px; color: #ffffff; font-size: 16px; font-weight: 600;">${safeAssignmentTitle}</p>
                    <p style="margin: 0; color: #a0a0a0; font-size: 14px;">Kund: <strong style="color: #ffffff;">${safeCustomerName}</strong></p>
                  </div>
                  <div style="background: #151515; border: 1px solid #2a2a2a; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                    <p style="margin: 0 0 4px; color: #888888; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Kundens kontaktuppgifter</p>
                    <p style="margin: 8px 0 0; color: #ffffff; font-size: 14px;">📧 <a href="mailto:${safeCustomerEmail}" style="color: #ffffff; text-decoration: underline;">${safeCustomerEmail}</a></p>
                  </div>
                  <div style="text-align: center;">
                    <a href="https://frilanshem.lovable.app/dashboard" style="display: inline-block; background: #ffffff; color: #000000; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">Gå till Dashboard →</a>
                  </div>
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

      try {
        await resend.emails.send({
          from: "Frilanshem <noreply@frilanshem.se>",
          to: [freelancerEmail],
          subject: `Du har accepterat uppdraget "${safeAssignmentTitle}" – Kundens kontaktuppgifter`,
          html: freelancerHtml,
        });
        console.log("Acceptance confirmation email sent to freelancer");
      } catch (e) {
        console.error("Error sending freelancer email:", e);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        conversationId: convData[0].conversation_id,
        code: conversationCode 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Send code error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
