import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { getAuthUser, unauthorized, forbidden } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PAYMENT_FIELDS = `
  id,
  status,
  gross_amount,
  platform_fee,
  net_amount,
  currency,
  paid_at,
  created_at,
  refunded_amount,
  dispute_status,
  freelancer_id,
  conversation_id
`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );

    const { conversationCode, agreementId } = await req.json();

    if (!conversationCode && !agreementId) {
      return new Response(JSON.stringify({ error: "Must provide conversationCode or agreementId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let payment: Record<string, unknown> | null = null;

    if (agreementId) {
      // Financial data by agreement id requires an authenticated freelancer
      // who actually owns the payment.
      const user = await getAuthUser(req);
      if (!user) return unauthorized(corsHeaders);

      const { data: profile } = await supabaseClient
        .from("freelancer_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile) return forbidden(corsHeaders);

      const { data, error } = await supabaseClient
        .from("payments")
        .select(PAYMENT_FIELDS)
        .eq("agreement_id", agreementId)
        .eq("freelancer_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      payment = data;
    } else {
      // Customer portal access: the conversation code is the customer's
      // private access secret and scopes the lookup to that conversation only.
      const code = String(conversationCode).trim();
      if (!/^[A-Za-z0-9-]{6,32}$/.test(code)) {
        return new Response(JSON.stringify({ error: "Invalid conversation code" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: conversation, error: convError } = await supabaseClient
        .from("conversations")
        .select("id")
        .eq("unique_code", code)
        .maybeSingle();

      if (convError || !conversation) {
        return new Response(JSON.stringify({ error: "Conversation not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data, error } = await supabaseClient
        .from("payments")
        .select(PAYMENT_FIELDS)
        .eq("conversation_id", conversation.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      payment = data;
    }

    if (!payment) {
      return new Response(JSON.stringify({ exists: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const { freelancer_id: _fid, conversation_id: _cid, ...safePayment } = payment as Record<string, any>;

    return new Response(
      JSON.stringify({
        exists: true,
        payment: {
          ...safePayment,
          gross_amount_sek: (safePayment.gross_amount ?? 0) / 100,
          platform_fee_sek: (safePayment.platform_fee ?? 0) / 100,
          net_amount_sek: (safePayment.net_amount ?? 0) / 100,
          refunded_amount_sek: (safePayment.refunded_amount || 0) / 100,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
    );
  } catch (error: unknown) {
    console.error("Payment status error:", error instanceof Error ? error.message : error);
    return new Response(JSON.stringify({ error: "Could not load payment status" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
