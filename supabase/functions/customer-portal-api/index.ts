import { signMessages, attachmentPath, signAvatar } from "../_shared/private-files.ts";
// A portal code alone cannot authorize approval.
import { verifiedCustomer, verificationRequired } from "../_shared/customer-verification.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PortalRequest {
  action: string;
  verificationToken?: string;
  code?: string;
  message?: string;
  senderName?: string;
  amount?: number;
  signature?: string;
  attachmentUrl?: string;
  attachmentType?: string;
  attachmentName?: string;
  rating?: number;
  reviewText?: string;
  reason?: string;
}

const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const body: PortalRequest = await req.json();
    const { action, code } = body;

    console.log(`Customer portal API called with action: ${action}`);

    if (!code || code.length < 6 || code.length > 12) {
      return new Response(
        JSON.stringify({ error: "Invalid code format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const sanitizedCode = escapeHtml(code.trim().toUpperCase());

    if (["approve_freelancer", "decline_freelancer", "accept_proposal"].includes(action) && !await verifiedCustomer(supabase, sanitizedCode, body.verificationToken)) return verificationRequired(corsHeaders);
    switch (action) {
      case "get_status": {
        // Get request status using the code
        const { data, error } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (error) {
          console.error("Error fetching request status:", error);
          return new Response(
            JSON.stringify({ error: "Request not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (!data || data.length === 0) {
          return new Response(
            JSON.stringify({ error: "Request not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const requestData = data[0];
        
        // Get customer_approved status from conversation if exists
        let customerApproved = false;
        let assignmentStatus = null;
        
        if (requestData.conversation_code) {
          const { data: convData } = await supabase.rpc("get_conversation_by_code", {
            p_code: requestData.conversation_code,
          });
          if (convData && convData.length > 0) {
            customerApproved = convData[0].customer_approved || false;
            assignmentStatus = convData[0].assignment_status || null;
          }
        }
        
        return new Response(
          JSON.stringify({
            status: "success",
            request: {
              id: requestData.id,
              requestId: requestData.request_id,
              customerName: requestData.customer_name,
              customerEmail: String(requestData.customer_email || "").replace(/^(.).*(@.*)$/, "$1***$2"),
              status: requestData.status,
              createdAt: requestData.created_at,
              requestStatus: requestData.request_status,
              title: requestData.request_title,
              description: requestData.request_description,
              category: requestData.request_category,
              budget: requestData.request_budget,
              timeline: requestData.request_timeline,
              assignedFreelancerId: requestData.assigned_freelancer_id,
              assignmentId: requestData.assignment_id,
              freelancerName: requestData.freelancer_name,
              freelancerAvatar: await signAvatar(supabase, requestData.freelancer_avatar),
              conversationCode: requestData.conversation_code,
              customerApproved,
              assignmentStatus,
            },
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_messages": {
        // First check if there's an active conversation with a freelancer
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ messages: [], error: "No active conversation" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Use the conversation code to get messages
        const conversationCode = requestData[0].conversation_code;
        const { data: messages, error } = await supabase.rpc("get_messages_by_code", {
          p_code: conversationCode,
        });

        if (error) {
          console.error("Error fetching messages:", error);
          return new Response(
            JSON.stringify({ messages: [] }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ messages: await signMessages(supabase, messages || [], sanitizedCode) }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "send_message": {
        const { message, senderName, attachmentUrl, attachmentType, attachmentName } = body;
        
        if ((!message || message.trim().length === 0) && !attachmentUrl) {
          return new Response(
            JSON.stringify({ error: "Message or attachment is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get the conversation code for the freelancer chat
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ error: "No active conversation with freelancer" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const conversationCode = requestData[0].conversation_code;
        const sanitizedMessage = message ? escapeHtml(message.trim().slice(0, 2000)) : "";
        const sanitizedSenderName = escapeHtml((senderName || requestData[0].customer_name).slice(0, 100));

        // Get conversation_id from the code
        const { data: convData } = await supabase.rpc("get_conversation_by_code", {
          p_code: conversationCode,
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
            sender_type: "customer",
            sender_name: sanitizedSenderName,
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
            JSON.stringify({ error: "Failed to send message" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, messageId: data?.id }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "propose_price": {
        const { amount } = body;

        if (!amount || amount <= 0) {
          return new Response(
            JSON.stringify({ error: "Invalid amount" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get the conversation code
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ error: "No active conversation with freelancer" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const conversationCode = requestData[0].conversation_code;

        const { data, error } = await supabase.rpc("create_price_proposal", {
          p_code: conversationCode,
          p_proposed_by: "customer",
          p_amount: amount,
        });

        if (error) {
          console.error("Error creating proposal:", error);
          return new Response(
            JSON.stringify({ error: "Failed to create proposal" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, negotiationId: data }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "accept_proposal": {
        const { signature } = body;

        // Get the conversation code
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ error: "No active conversation" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const conversationCode = requestData[0].conversation_code;

        const { data, error } = await supabase.rpc("accept_proposal", {
          p_code: conversationCode,
          p_acceptor_type: "customer",
          p_signature: signature || null,
        });

        if (error) {
          console.error("Error accepting proposal:", error);
          return new Response(
            JSON.stringify({ error: "Failed to accept proposal" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, agreementId: data }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_negotiation_status": {
        // Get the conversation code
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ status: null }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const conversationCode = requestData[0].conversation_code;

        const { data, error } = await supabase.rpc("get_negotiation_status", {
          p_code: conversationCode,
        });

        if (error) {
          console.error("Error fetching negotiation status:", error);
          return new Response(
            JSON.stringify({ status: null }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ status: data?.[0] || null }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_agreement_details": {
        // Get agreement details for PDF generation
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ error: "No agreement found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const conversationCode = requestData[0].conversation_code;

        // Get conversation details
        const { data: convData } = await supabase.rpc("get_conversation_by_code", {
          p_code: conversationCode,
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

      case "submit_review": {
        const { rating, reviewText } = body as { rating?: number; reviewText?: string };
        
        if (!rating || rating < 1 || rating > 5) {
          return new Response(
            JSON.stringify({ error: "Rating must be between 1 and 5" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data, error } = await supabase.rpc("submit_review", {
          p_code: sanitizedCode,
          p_rating: rating,
          p_review_text: reviewText || null,
        });

        if (error) {
          console.error("Error submitting review:", error);
          return new Response(
            JSON.stringify({ error: error.message || "Failed to submit review" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, reviewId: data }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_review": {
        const { data, error } = await supabase.rpc("get_review_by_code", {
          p_code: sanitizedCode,
        });

        if (error) {
          console.error("Error fetching review:", error);
          return new Response(
            JSON.stringify({ review: null }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ review: data?.[0] || null }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "approve_freelancer": {
        // Get the conversation code
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ error: "No active conversation" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const conversationCode = requestData[0].conversation_code;
        
        const { data, error } = await supabase.rpc("customer_approve_freelancer", {
          p_code: conversationCode,
        });

        if (error) {
          console.error("Error approving freelancer:", error);
          return new Response(
            JSON.stringify({ error: "Failed to approve freelancer" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Send notification email to freelancer
        try {
          const supabaseUrl = Deno.env.get("SUPABASE_URL");
          await fetch(`${supabaseUrl}/functions/v1/notify-freelancer-decision`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
            },
            body: JSON.stringify({
              freelancerId: requestData[0].assigned_freelancer_id,
              customerName: requestData[0].customer_name,
              assignmentTitle: requestData[0].request_title,
              decision: "approved",
            }),
          });
          console.log("Approval notification sent to freelancer");
        } catch (notifyErr) {
          console.error("Failed to send approval notification:", notifyErr);
        }

        return new Response(
          JSON.stringify(data),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "decline_freelancer": {
        const { reason } = body as { reason?: string };
        
        // Get the conversation code
        const { data: requestData } = await supabase.rpc("get_request_by_code", {
          p_code: sanitizedCode,
        });

        if (!requestData || requestData.length === 0 || !requestData[0].conversation_code) {
          return new Response(
            JSON.stringify({ error: "No active conversation" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const conversationCode = requestData[0].conversation_code;
        
        const { data, error } = await supabase.rpc("customer_decline_freelancer", {
          p_code: conversationCode,
          p_reason: reason || null,
        });

        if (error) {
          console.error("Error declining freelancer:", error);
          return new Response(
            JSON.stringify({ error: "Failed to decline freelancer" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Send notification email to freelancer
        try {
          const supabaseUrl = Deno.env.get("SUPABASE_URL");
          await fetch(`${supabaseUrl}/functions/v1/notify-freelancer-decision`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
            },
            body: JSON.stringify({
              freelancerId: requestData[0].assigned_freelancer_id,
              customerName: requestData[0].customer_name,
              assignmentTitle: requestData[0].request_title,
              decision: "declined",
              reason: reason || null,
            }),
          });
          console.log("Decline notification sent to freelancer");
        } catch (notifyErr) {
          console.error("Failed to send decline notification:", notifyErr);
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
    console.error("Customer portal API error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
