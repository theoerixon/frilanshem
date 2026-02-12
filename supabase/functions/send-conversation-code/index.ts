import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { Resend } from "https://esm.sh/resend@2.0.0";

const ELKS_API_USERNAME = Deno.env.get("ELKS_API_USERNAME");
const ELKS_API_PASSWORD = Deno.env.get("ELKS_API_PASSWORD");
const ELKS_SENDER = Deno.env.get("ELKS_SENDER") || "Frilanshem";

async function sendSms(to: string, message: string) {
  if (!ELKS_API_USERNAME || !ELKS_API_PASSWORD) return;
  try {
    const res = await fetch("https://api.46elks.com/a1/sms", {
      method: "POST",
      headers: {
        Authorization: "Basic " + btoa(`${ELKS_API_USERNAME}:${ELKS_API_PASSWORD}`),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ from: ELKS_SENDER, to, message }),
    });
    if (!res.ok) console.error("46elks SMS error:", await res.text());
    else console.log("SMS sent to", to);
  } catch (e) {
    console.error("SMS send error:", e);
  }
}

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
    // Verify authorization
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

    // Validate inputs
    if (!assignmentId || !freelancerId || !customerEmail || !customerName) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // AUTHORIZATION CHECK: Verify the authenticated user owns the freelancer profile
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

    // AUTHORIZATION CHECK: Verify assignment is accepted by this freelancer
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

    // Use service role to create conversation
    const serviceSupabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Create conversation with unique code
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

    // Send email to customer
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    
    const safeCustomerName = escapeHtml(customerName.slice(0, 100));
    const safeAssignmentTitle = escapeHtml(assignmentTitle.slice(0, 200));
    const safeFreelancerName = escapeHtml(freelancerName.slice(0, 100));
    const safeFreelancerBio = freelancerBio ? escapeHtml(freelancerBio.slice(0, 300)) : null;
    const safeFreelancerEmail = freelancerEmail ? escapeHtml(freelancerEmail.slice(0, 100)) : null;
    const safeFreelancerPhone = freelancerPhone ? escapeHtml(freelancerPhone.slice(0, 20)) : null;

    // Build freelancer profile section with avatar
    const avatarSection = freelancerAvatar 
      ? `<img src="${freelancerAvatar}" alt="${safeFreelancerName}" style="width: 80px; height: 80px; border-radius: 16px; object-fit: cover; border: 3px solid #2563eb;" />`
      : `<div style="width: 80px; height: 80px; border-radius: 16px; background: linear-gradient(135deg, #e0e7ff, #c7d2fe); display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: bold; color: #4f46e5;">${safeFreelancerName.charAt(0).toUpperCase()}</div>`;

    const contactInfo = [];
    if (safeFreelancerEmail) contactInfo.push(`📧 ${safeFreelancerEmail}`);
    if (safeFreelancerPhone) contactInfo.push(`📞 ${safeFreelancerPhone}`);

    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1e293b; margin: 0; padding: 0; background-color: #f1f5f9; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .email-card { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1); }
          .header { background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e40af 100%); color: white; padding: 40px 30px; text-align: center; }
          .header h1 { margin: 0 0 8px 0; font-size: 24px; font-weight: 700; }
          .header p { margin: 0; opacity: 0.9; font-size: 15px; }
          .content { padding: 30px; }
          .freelancer-card { background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border-radius: 16px; padding: 24px; margin: 20px 0; border: 1px solid #e2e8f0; }
          .freelancer-header { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 16px; }
          .freelancer-info { flex: 1; }
          .freelancer-name { font-size: 20px; font-weight: 700; color: #1e293b; margin: 0 0 4px 0; }
          .freelancer-badge { display: inline-block; background: linear-gradient(135deg, #22c55e, #16a34a); color: white; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 20px; margin-bottom: 8px; }
          .freelancer-bio { color: #64748b; font-size: 14px; margin: 12px 0 0 0; line-height: 1.5; font-style: italic; }
          .freelancer-contact { margin-top: 12px; font-size: 13px; color: #475569; }
          .freelancer-contact span { display: block; margin-bottom: 4px; }
          .message-box { background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 0 8px 8px 0; padding: 16px 20px; margin: 24px 0; }
          .message-box p { margin: 0; color: #1e40af; font-size: 15px; }
          .assignment-info { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 20px 0; }
          .assignment-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; margin: 0 0 4px 0; }
          .assignment-title { font-size: 16px; font-weight: 600; color: #1e293b; margin: 0; }
          .code-box { background: linear-gradient(135deg, #fefce8 0%, #fef9c3 100%); border: 2px dashed #ca8a04; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0; }
          .code-label { font-size: 13px; color: #854d0e; margin: 0 0 8px 0; font-weight: 500; }
          .code { font-size: 36px; font-weight: 800; color: #854d0e; letter-spacing: 6px; font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace; margin: 0; }
          .btn { display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; box-shadow: 0 4px 14px 0 rgba(37, 99, 235, 0.4); }
          .btn:hover { background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%); }
          .cta-section { text-align: center; margin: 30px 0; }
          .steps { margin: 24px 0; }
          .step { display: flex; gap: 12px; margin-bottom: 12px; }
          .step-number { width: 28px; height: 28px; background: #2563eb; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; flex-shrink: 0; }
          .step-text { color: #475569; font-size: 14px; padding-top: 4px; }
          .footer { background: #f8fafc; padding: 24px 30px; text-align: center; border-top: 1px solid #e2e8f0; }
          .footer p { margin: 0; color: #64748b; font-size: 13px; }
          .footer a { color: #2563eb; text-decoration: none; }
          .important { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px 16px; margin: 20px 0; }
          .important p { margin: 0; color: #991b1b; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="email-card">
            <div class="header">
              <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/brand%2Flogo.png" alt="Frilanshem" style="height: 36px; margin-bottom: 16px;" />
              <h1>🎉 Din frilansare har accepterat!</h1>
              <p>Grattis! Du är ett steg närmare att få ditt uppdrag utfört.</p>
            </div>
            
            <div class="content">
              <p style="font-size: 16px; margin: 0 0 20px 0;">Hej <strong>${safeCustomerName}</strong>,</p>
              
              <!-- Freelancer Profile Card -->
              <div class="freelancer-card">
                <div class="freelancer-header">
                  ${avatarSection}
                  <div class="freelancer-info">
                    <span class="freelancer-badge">✓ Verifierad frilansare</span>
                    <h3 class="freelancer-name">${safeFreelancerName}</h3>
                    ${contactInfo.length > 0 ? `<div class="freelancer-contact">${contactInfo.map(c => `<span>${c}</span>`).join('')}</div>` : ''}
                  </div>
                </div>
                ${safeFreelancerBio ? `<p class="freelancer-bio">"${safeFreelancerBio}"</p>` : ''}
              </div>
              
              <!-- Personal Message -->
              <div class="message-box">
                <p>💬 "Hej! Jag tar gärna mig an ditt uppdrag. Jag ser fram emot att diskutera detaljerna med dig och hjälpa dig uppnå det resultat du önskar."</p>
              </div>
              
              <!-- Assignment Info -->
              <div class="assignment-info">
                <p class="assignment-label">Ditt uppdrag</p>
                <p class="assignment-title">${safeAssignmentTitle}</p>
              </div>
              
              <!-- Conversation Code -->
              <div class="code-box">
                <p class="code-label">🔑 Din unika konversationskod</p>
                <p class="code">${conversationCode}</p>
              </div>
              
              <!-- Steps -->
              <div class="steps">
                <p style="font-weight: 600; margin: 0 0 12px 0; color: #1e293b;">Så här kommer du igång:</p>
                <div class="step">
                  <div class="step-number">1</div>
                  <div class="step-text">Gå till <a href="https://frilanshem.lovable.app" style="color: #2563eb;">frilanshem.lovable.app</a></div>
                </div>
                <div class="step">
                  <div class="step-number">2</div>
                  <div class="step-text">Klicka på chattikonen längst ner till höger</div>
                </div>
                <div class="step">
                  <div class="step-number">3</div>
                  <div class="step-text">Skriv in din kod och börja diskutera uppdraget</div>
                </div>
              </div>
              
              <div class="cta-section">
                <a href="https://frilanshem.lovable.app" class="btn">Starta konversationen →</a>
              </div>
              
              <div class="important">
                <p>⚠️ <strong>Viktigt:</strong> Spara denna kod! Du behöver den för att fortsätta konversationen med din frilansare.</p>
              </div>
            </div>
            
            <div class="footer">
              <p>Med vänliga hälsningar,<br><strong>Teamet på Frilanshem</strong></p>
              <p style="margin-top: 12px;"><a href="https://frilanshem.lovable.app">frilanshem.lovable.app</a></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const { error: emailError } = await resend.emails.send({
      from: "Frilanshem <noreply@frilanshem.se>",
      to: [customerEmail],
      subject: `Din frilansare har accepterat - Kod: ${conversationCode}`,
      html: htmlBody,
    });

    if (emailError) {
      console.error("Email send error:", emailError);
      // Don't fail the whole operation if email fails
    }

    // Send SMS to customer if phone number available
    const { data: assignmentFullData } = await serviceSupabase
      .from("assignments")
      .select("contact_phone")
      .eq("id", assignmentId)
      .single();

    if (assignmentFullData?.contact_phone) {
      const smsMessage = `Hej ${customerName}! Din frilansare ${freelancerName} har accepterat ditt uppdrag "${assignmentTitle.slice(0, 60)}". Kontakta dem: ${freelancerEmail || ""}${freelancerPhone ? " / " + freelancerPhone : ""}. Kod: ${conversationCode}`;
      await sendSms(assignmentFullData.contact_phone, smsMessage);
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