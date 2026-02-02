import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { Resend } from "https://esm.sh/resend@2.0.0";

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
    const { assignmentId, freelancerId, customerEmail, customerName, assignmentTitle, freelancerName } = body;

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

    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2563eb, #1d4ed8); color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center; }
          .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
          .code-box { background: white; border: 2px dashed #2563eb; border-radius: 12px; padding: 20px; text-align: center; margin: 20px 0; }
          .code { font-size: 32px; font-weight: bold; color: #2563eb; letter-spacing: 4px; font-family: monospace; }
          .info { background: white; border-radius: 8px; padding: 15px; margin: 15px 0; }
          .footer { text-align: center; padding: 20px; color: #64748b; font-size: 14px; }
          .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">🎉 Din frilansare har accepterat!</h1>
          </div>
          <div class="content">
            <p>Hej ${safeCustomerName},</p>
            <p>Goda nyheter! <strong>${safeFreelancerName}</strong> har accepterat ditt uppdrag och är redo att börja diskutera detaljerna med dig.</p>
            
            <div class="info">
              <strong>Uppdrag:</strong> ${safeAssignmentTitle}
            </div>
            
            <p>Använd din unika kod för att starta en konversation:</p>
            
            <div class="code-box">
              <p style="margin: 0 0 10px 0; color: #64748b;">Din konversationskod</p>
              <div class="code">${conversationCode}</div>
            </div>
            
            <p>Gå till vår hemsida och klicka på chattikonen. Skriv in din kod för att börja prata med din frilansare. Ni kan diskutera uppdraget och komma överens om ett pris.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://frilanshem.lovable.app" class="btn">Gå till Frilanshem</a>
            </div>
            
            <p><strong>Viktigt:</strong> Spara denna kod! Du behöver den för att fortsätta konversationen.</p>
          </div>
          <div class="footer">
            <p>Med vänliga hälsningar,<br>Teamet på Frilanshem</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const { error: emailError } = await resend.emails.send({
      from: "Frilanshem <onboarding@resend.dev>",
      to: [customerEmail],
      subject: `Din frilansare har accepterat - Kod: ${conversationCode}`,
      html: htmlBody,
    });

    if (emailError) {
      console.error("Email send error:", emailError);
      // Don't fail the whole operation if email fails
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