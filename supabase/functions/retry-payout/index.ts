import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseClient = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify admin role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Unauthorized");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("Unauthorized");
    }

    // Check admin role
    const { data: roles } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roles) {
      throw new Error("Admin access required");
    }

    const { payoutRequestId } = await req.json();

    if (!payoutRequestId) {
      throw new Error("Missing payoutRequestId");
    }

    // Get payout request
    const { data: payoutRequest, error: prError } = await supabaseClient
      .from("payout_requests")
      .select("*, payments(*)")
      .eq("id", payoutRequestId)
      .single();

    if (prError || !payoutRequest) {
      throw new Error("Payout request not found");
    }

    if (!["pending", "failed"].includes(payoutRequest.status)) {
      throw new Error("Can only retry pending or failed payout requests");
    }

    // Get API settings
    const { data: apiSettings } = await supabaseClient
      .from("platform_settings")
      .select("value")
      .eq("key", "payroll_api_url")
      .single();

    if (!apiSettings?.value?.enabled || !apiSettings?.value?.url) {
      throw new Error("External payroll API not configured");
    }

    // Send to external API
    console.log("Retrying payout to:", apiSettings.value.url);

    const payrollApiKey = Deno.env.get("PAYROLL_API_KEY");
    if (!payrollApiKey) {
      throw new Error("PAYROLL_API_KEY is not configured");
    }
    if (!String(apiSettings.value.url).startsWith("https://")) {
      throw new Error("Payroll API URL must use HTTPS");
    }

    const response = await fetch(apiSettings.value.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${payrollApiKey}`,
      },
      body: JSON.stringify(payoutRequest.request_payload),
    });

    const responseData = await response.json().catch(() => ({}));

    if (response.ok) {
      await supabaseClient
        .from("payout_requests")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
          response_payload: responseData,
          external_reference: responseData.reference || responseData.id,
          attempt_count: payoutRequest.attempt_count + 1,
          error_message: null,
          next_retry_at: null,
        })
        .eq("id", payoutRequestId);

      await supabaseClient
        .from("payments")
        .update({ status: "sent_to_payroll" })
        .eq("id", payoutRequest.payment_id);

      return new Response(
        JSON.stringify({ success: true, message: "Payout sent successfully" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    } else {
      const errorMsg = `API returned ${response.status}: ${JSON.stringify(responseData)}`;
      
      await supabaseClient
        .from("payout_requests")
        .update({
          attempt_count: payoutRequest.attempt_count + 1,
          error_message: errorMsg,
        })
        .eq("id", payoutRequestId);

      throw new Error(errorMsg);
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Retry payout error:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
    );
  }
});
