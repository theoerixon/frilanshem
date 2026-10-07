import { signMessages, attachmentPath, signAvatar } from "../_shared/private-files.ts";
// Privileged actions require independently verified identities.
import { getAuthUser, forbidden } from "../_shared/auth.ts";
import { verifiedCustomer, verificationRequired } from "../_shared/customer-verification.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConversationRequest {
  action: string;
  verificationToken?: string;
  code?: string;
  message?: string;
  senderName?: string;
  senderType?: string;
  amount?: number;
  signature?: string;
  attachmentUrl?: string;
  attachmentType?: string;
  attachmentName?: string;
  reason?: string;
}

const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Helper to send notification email (fire and forget)
const sendNegotiationNotification = async (
  supabaseUrl: string,
  supabaseKey: string,
  payload: {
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
) => {
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/notify-negotiation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Failed to send notification:", error);
    } else {
      console.log("Notification sent successfully for:", payload.type);
    }
  } catch (error) {
    console.error("Error sending notification:", error);
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body: ConversationRequest = await req.json();
    const { action, code } = body;

    if (!code || typeof code !== "string" || code.length < 6 || code.length > 12) {
      return new Response(
        JSON.stringify({ error: "Invalid conversation code" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const sanitizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, "");

    const sensitiveCustomerAction = ["approve_freelancer", "decline_freelancer", "accept_proposal"].includes(action);
    if (body.senderType === "freelancer") {
      const user = await getAuthUser(req);
      if (!user) return forbidden(corsHeaders);
      const { data: conversation } = await supabase.from("conversations").select("freelancer_id").eq("unique_code", sanitizedCode).maybeSingle();
      const { data: profile } = await supabase.from("freelancer_profiles").select("id").eq("user_id", user.id).maybeSingle();
      if (!conversation || !profile || conversation.freelancer_id !== profile.id) return forbidden(corsHeaders);
    }
    if (sensitiveCustomerAction && (action !== "accept_proposal" || body.senderType !== "freelancer") && !await verifiedCustomer(supabase, sanitizedCode, body.verificationToken)) return verificationRequired(corsHeaders);
    switch (action) {
      case "get_conversation": {
        const { data, error } = await supabase.rpc("get_conversation_by_code", {
          p_code: sanitizedCode,
        });

        if (error || !data || data.length === 0) {
          return new Response(
            JSON.stringify({ error: "Conversation not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ conversation: { ...data[0], freelancer_avatar: await signAvatar(supabase, data[0].freelancer_avatar) } }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_messages": {
        const { data, error } = await supabase.rpc("get_messages_by_code", {
          p_code: sanitizedCode,
        });

        if (error) {
          console.error("Error fetching messages:", error);
          return new Response(
            JSON.stringify({ error: "Failed to fetch messages" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ messages: await signMessages(supabase, data || [], sanitizedCode) }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "send_message": {
        const { message, senderName, senderType, attachmentUrl, attachmentType, attachmentName } = body;

        if ((!message || typeof message !== "string" || message.trim().length === 0) && !attachmentUrl) {
          return new Response(
            JSON.stringify({ error: "Message or attachment is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (!senderType || !["customer", "freelancer"].includes(senderType)) {
          return new Response(
            JSON.stringify({ error: "Invalid sender type" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const sanitizedMessage = message ? escapeHtml(message.trim().slice(0, 2000)) : "";
        const sanitizedSenderName = escapeHtml((senderName || "").trim().slice(0, 100));

        // Get conversation details
        const { data: convData } = await supabase.rpc("get_conversation_by_code", {
          p_code: sanitizedCode,
        });

        if (!convData || convData.length === 0) {
          return new Response(
            JSON.stringify({ error: "Conversation not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (attachmentUrl && (!attachmentPath(attachmentUrl) || !attachmentUrl.startsWith(`${convData[0].id}/`))) return new Response(JSON.stringify({ error: "Invalid attachment" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        // Insert message with attachment support
        const { data, error } = await supabase
          .from("conversation_messages")
          .insert({
            conversation_id: convData[0].id,
            sender_type: senderType,
            sender_name: sanitizedSenderName || (senderType === "customer" ? "Kund" : "Frilansare"),
            content: sanitizedMessage,
            attachment_url: attachmentUrl || null,
            attachment_type: attachmentType || null,
            attachment_name: attachmentName || null,
          })
          .select("id")
          .single();

        if (error) {
          console.error("Error sending message:", error);
          return new Response(
            JSON.stringify({ error: "Kunde inte skicka meddelandet" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, messageId: data?.id }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "propose_price": {
        const { amount, senderType } = body;

        if (typeof amount !== "number" || amount <= 0 || amount > 10000000) {
          return new Response(
            JSON.stringify({ error: "Invalid amount" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (!senderType || !["customer", "freelancer"].includes(senderType)) {
          return new Response(
            JSON.stringify({ error: "Invalid sender type" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get conversation details for notification
        const { data: convData } = await supabase.rpc("get_conversation_by_code", {
          p_code: sanitizedCode,
        });

        // Check if there's an existing pending proposal (counter offer)
        const { data: existingNeg } = await supabase.rpc("get_negotiation_status", {
          p_code: sanitizedCode,
        });
        const isCounterOffer = existingNeg && existingNeg[0]?.status === "pending";

        const { data, error } = await supabase.rpc("create_price_proposal", {
          p_code: sanitizedCode,
          p_proposed_by: senderType,
          p_amount: amount,
        });

        if (error) {
          console.error("Error creating proposal:", error);
          return new Response(
            JSON.stringify({ error: "Failed to create proposal" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Send notification to the other party (fire and forget)
        if (convData && convData[0]) {
          const conv = convData[0];
          const recipientIsCustomer = senderType === "freelancer";
          
          if (recipientIsCustomer) {
            // Notify customer
            sendNegotiationNotification(supabaseUrl, supabaseAnonKey, {
              type: isCounterOffer ? "counter_offer" : "price_proposed",
              recipientEmail: conv.customer_email,
              recipientName: conv.customer_name,
              senderName: conv.freelancer_name,
              senderType: "freelancer",
              amount,
              assignmentTitle: conv.assignment_title,
              conversationCode: sanitizedCode,
              chatUrl: `https://frilanshem.lovable.app/?chat=${sanitizedCode}`,
            });
          } else {
            // Notify freelancer
            const { data: fpData } = await supabase
              .from("freelancer_profiles")
              .select("email, full_name")
              .eq("id", conv.freelancer_id)
              .single();

            if (fpData) {
              sendNegotiationNotification(supabaseUrl, supabaseAnonKey, {
                type: isCounterOffer ? "counter_offer" : "price_proposed",
                recipientEmail: fpData.email,
                recipientName: fpData.full_name,
                senderName: conv.customer_name,
                senderType: "customer",
                amount,
                assignmentTitle: conv.assignment_title,
              });
            }
          }
        }

        return new Response(
          JSON.stringify({ success: true, negotiationId: data }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "accept_proposal": {
        const { senderType, signature } = body;

        if (!senderType || !["customer", "freelancer"].includes(senderType)) {
          return new Response(
            JSON.stringify({ error: "Invalid sender type" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get conversation and negotiation details before accepting
        const { data: convData } = await supabase.rpc("get_conversation_by_code", {
          p_code: sanitizedCode,
        });
        const { data: negData } = await supabase.rpc("get_negotiation_status", {
          p_code: sanitizedCode,
        });

        const { data, error } = await supabase.rpc("accept_proposal", {
          p_code: sanitizedCode,
          p_acceptor_type: senderType,
          p_signature: signature || null,
        });

        if (error) {
          console.error("Error accepting proposal:", error);
          return new Response(
            JSON.stringify({ error: "Failed to accept proposal" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Check if agreement is now fully signed
        const { data: updatedNeg } = await supabase.rpc("get_negotiation_status", {
          p_code: sanitizedCode,
        });
        const isFullySigned = updatedNeg && updatedNeg[0]?.agreement_status === "signed";

        // Send notifications (fire and forget)
        if (convData && convData[0] && negData && negData[0]) {
          const conv = convData[0];
          const amount = negData[0].amount;
          
          // Get freelancer email
          const { data: fpData } = await supabase
            .from("freelancer_profiles")
            .select("email, full_name")
            .eq("id", conv.freelancer_id)
            .single();

          if (isFullySigned) {
            // Notify both parties about signed agreement
            sendNegotiationNotification(supabaseUrl, supabaseAnonKey, {
              type: "agreement_signed",
              recipientEmail: conv.customer_email,
              recipientName: conv.customer_name,
              senderName: conv.freelancer_name,
              senderType: "freelancer",
              amount,
              assignmentTitle: conv.assignment_title,
            });

            if (fpData) {
              sendNegotiationNotification(supabaseUrl, supabaseAnonKey, {
                type: "agreement_signed",
                recipientEmail: fpData.email,
                recipientName: fpData.full_name,
                senderName: conv.customer_name,
                senderType: "customer",
                amount,
                assignmentTitle: conv.assignment_title,
              });
            }
          } else {
            // Notify the other party that they need to sign
            const recipientIsCustomer = senderType === "freelancer";
            
            if (recipientIsCustomer) {
              sendNegotiationNotification(supabaseUrl, supabaseAnonKey, {
                type: "price_accepted",
                recipientEmail: conv.customer_email,
                recipientName: conv.customer_name,
                senderName: conv.freelancer_name,
                senderType: "freelancer",
                amount,
                assignmentTitle: conv.assignment_title,
                conversationCode: sanitizedCode,
                chatUrl: `https://frilanshem.lovable.app/?chat=${sanitizedCode}`,
              });
            } else if (fpData) {
              sendNegotiationNotification(supabaseUrl, supabaseAnonKey, {
                type: "price_accepted",
                recipientEmail: fpData.email,
                recipientName: fpData.full_name,
                senderName: conv.customer_name,
                senderType: "customer",
                amount,
                assignmentTitle: conv.assignment_title,
              });
            }
          }
        }

        return new Response(
          JSON.stringify({ success: true, agreementId: data }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_negotiation_status": {
        const { data, error } = await supabase.rpc("get_negotiation_status", {
          p_code: sanitizedCode,
        });

        if (error) {
          console.error("Error getting status:", error);
          return new Response(
            JSON.stringify({ error: "Failed to get negotiation status" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ status: data?.[0] || null }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_agreement_details": {
        // Get conversation details
        const { data: convData } = await supabase.rpc("get_conversation_by_code", {
          p_code: sanitizedCode,
        });

        if (!convData || convData.length === 0) {
          return new Response(
            JSON.stringify({ error: "Conversation not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get binding agreement
        const { data: agreementData, error: agreementError } = await supabase
          .from("binding_agreements")
          .select("*")
          .eq("conversation_id", convData[0].id)
          .eq("status", "signed")
          .single();

        if (agreementError || !agreementData) {
          return new Response(
            JSON.stringify({ error: "No signed agreement found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({
            agreement: {
              id: agreementData.id,
              customerName: convData[0].customer_name,
              freelancerName: convData[0].freelancer_name,
              assignmentTitle: convData[0].assignment_title,
              assignmentDescription: convData[0].assignment_description,
              finalAmount: agreementData.final_amount,
              customerSignature: agreementData.customer_signature,
              freelancerSignature: agreementData.freelancer_signature,
              signedAt: agreementData.freelancer_agreed_at || agreementData.customer_agreed_at,
            },
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "approve_freelancer": {
        const { data, error } = await supabase.rpc("customer_approve_freelancer", {
          p_code: sanitizedCode,
        });

        if (error) {
          console.error("Error approving freelancer:", error);
          return new Response(
            JSON.stringify({ error: "Failed to approve freelancer" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify(data),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "decline_freelancer": {
        const { reason } = body as { reason?: string };
        
        const { data, error } = await supabase.rpc("customer_decline_freelancer", {
          p_code: sanitizedCode,
          p_reason: reason || null,
        });

        if (error) {
          console.error("Error declining freelancer:", error);
          return new Response(
            JSON.stringify({ error: "Failed to decline freelancer" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify(data),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: "Invalid action" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("Conversation API error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
