import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { conversationCode, agreementId } = await req.json();

    if (!conversationCode && !agreementId) {
      throw new Error("Must provide conversationCode or agreementId");
    }

    let payment;

    if (agreementId) {
      const { data, error } = await supabaseClient
        .from("payments")
        .select(`
          id,
          status,
          gross_amount,
          platform_fee,
          net_amount,
          currency,
          paid_at,
          created_at,
          refunded_amount,
          dispute_status
        `)
        .eq("agreement_id", agreementId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      payment = data;
    } else {
      // Get conversation by code first
      const { data: conversation, error: convError } = await supabaseClient
        .from("conversations")
        .select("id")
        .eq("unique_code", conversationCode)
        .single();

      if (convError || !conversation) {
        throw new Error("Conversation not found");
      }

      const { data, error } = await supabaseClient
        .from("payments")
        .select(`
          id,
          status,
          gross_amount,
          platform_fee,
          net_amount,
          currency,
          paid_at,
          created_at,
          refunded_amount,
          dispute_status
        `)
        .eq("conversation_id", conversation.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      payment = data;
    }

    if (!payment) {
      return new Response(
        JSON.stringify({ exists: false }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // Convert amounts from öre to SEK for display
    return new Response(
      JSON.stringify({
        exists: true,
        payment: {
          ...payment,
          gross_amount_sek: payment.gross_amount / 100,
          platform_fee_sek: payment.platform_fee / 100,
          net_amount_sek: payment.net_amount / 100,
          refunded_amount_sek: (payment.refunded_amount || 0) / 100,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Payment status error:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
    );
  }
});
