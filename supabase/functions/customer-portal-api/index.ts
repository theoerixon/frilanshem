import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PortalRequest {
  action: string;
  code?: string;
  message?: string;
  senderName?: string;
  amount?: number;
  signature?: string;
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
        
        return new Response(
          JSON.stringify({
            status: "success",
            request: {
              id: requestData.id,
              requestId: requestData.request_id,
              customerName: requestData.customer_name,
              customerEmail: requestData.customer_email,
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
              freelancerAvatar: requestData.freelancer_avatar,
              conversationCode: requestData.conversation_code,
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
          JSON.stringify({ messages: messages || [] }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "send_message": {
        const { message, senderName } = body;
        
        if (!message || message.trim().length === 0) {
          return new Response(
            JSON.stringify({ error: "Message is required" }),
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
        const sanitizedMessage = escapeHtml(message.trim().slice(0, 2000));
        const sanitizedSenderName = escapeHtml((senderName || requestData[0].customer_name).slice(0, 100));

        const { data, error } = await supabase.rpc("add_message_by_code", {
          p_code: conversationCode,
          p_sender_type: "customer",
          p_sender_name: sanitizedSenderName,
          p_content: sanitizedMessage,
        });

        if (error) {
          console.error("Error sending message:", error);
          return new Response(
            JSON.stringify({ error: "Failed to send message" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, messageId: data }),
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
