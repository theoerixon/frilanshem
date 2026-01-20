import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConversationRequest {
  action: string;
  code?: string;
  message?: string;
  senderName?: string;
  senderType?: string;
  amount?: number;
  signature?: string;
}

const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body: ConversationRequest = await req.json();
    const { action, code } = body;

    if (!code || typeof code !== "string" || code.length < 6 || code.length > 12) {
      return new Response(
        JSON.stringify({ error: "Invalid conversation code" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const sanitizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, "");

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
          JSON.stringify({ conversation: data[0] }),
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
          JSON.stringify({ messages: data || [] }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "send_message": {
        const { message, senderName, senderType } = body;

        if (!message || typeof message !== "string" || message.trim().length === 0) {
          return new Response(
            JSON.stringify({ error: "Message is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (!senderType || !["customer", "freelancer"].includes(senderType)) {
          return new Response(
            JSON.stringify({ error: "Invalid sender type" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const sanitizedMessage = escapeHtml(message.trim().slice(0, 2000));
        const sanitizedSenderName = escapeHtml((senderName || "").trim().slice(0, 100));

        const { data, error } = await supabase.rpc("add_message_by_code", {
          p_code: sanitizedCode,
          p_sender_type: senderType,
          p_sender_name: sanitizedSenderName || (senderType === "customer" ? "Kund" : "Frilansare"),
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