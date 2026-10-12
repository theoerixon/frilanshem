import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2025-08-27.basil",
});

const supabaseClient = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Log webhook event for audit
async function logWebhookEvent(
  stripeEventId: string,
  eventType: string,
  payload: unknown,
  paymentId?: string,
  processed = false,
  errorMessage?: string
) {
  try {
    await supabaseClient.from("webhook_events").insert({
      stripe_event_id: stripeEventId,
      event_type: eventType,
      payload: payload,
      payment_id: paymentId,
      processed,
      processed_at: processed ? new Date().toISOString() : null,
      error_message: errorMessage,
    });
  } catch (error) {
    console.error("Failed to log webhook event:", error);
  }
}

// Handle checkout.session.completed
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  console.log("Processing checkout.session.completed:", session.id);

  const metadata = session.metadata;
  if (!metadata?.agreement_id) {
    console.log("No agreement_id in metadata, skipping");
    return;
  }

  // Update existing payment record or create one
  const { data: existingPayment } = await supabaseClient
    .from("payments")
    .select("id")
    .eq("stripe_checkout_session_id", session.id)
    .maybeSingle();

  const paymentData = {
    stripe_payment_intent_id: session.payment_intent as string,
    status: "paid" as const,
    paid_at: new Date().toISOString(),
  };

  if (existingPayment) {
    await supabaseClient
      .from("payments")
      .update(paymentData)
      .eq("id", existingPayment.id);
    
    console.log("Updated payment:", existingPayment.id);
  } else {
    // Create payment record if it doesn't exist
    const { error } = await supabaseClient.from("payments").insert({
      conversation_id: metadata.conversation_id,
      agreement_id: metadata.agreement_id,
      freelancer_id: metadata.freelancer_id,
      stripe_checkout_session_id: session.id,
      stripe_payment_intent_id: session.payment_intent as string,
      gross_amount: parseInt(metadata.gross_amount || "0"),
      platform_fee: parseInt(metadata.platform_fee || "0"),
      net_amount: parseInt(metadata.net_amount || "0"),
      customer_name: metadata.customer_name || "",
      customer_email: metadata.customer_email || "",
      status: "paid",
      paid_at: new Date().toISOString(),
    });

    if (error) {
      console.error("Failed to create payment:", error);
      throw error;
    }
    console.log("Created new payment record");
  }

  // Update conversation status
  await supabaseClient
    .from("conversations")
    .update({ status: "payment_completed" })
    .eq("id", metadata.conversation_id);

  // Trigger payout request to external payroll company
  await triggerPayoutRequest(metadata);
}

// Handle payment_intent.succeeded
async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log("Processing payment_intent.succeeded:", paymentIntent.id);

  // Update payment with charge ID
  const { data: payment } = await supabaseClient
    .from("payments")
    .select("id, status")
    .eq("stripe_payment_intent_id", paymentIntent.id)
    .maybeSingle();

  if (payment) {
    const chargeId = paymentIntent.latest_charge as string;
    await supabaseClient
      .from("payments")
      .update({
        stripe_charge_id: chargeId,
        status: payment.status === "pending" ? "paid" : payment.status,
        paid_at: payment.status === "pending" ? new Date().toISOString() : undefined,
      })
      .eq("id", payment.id);
  }
}

// Handle charge.refunded
async function handleChargeRefunded(charge: Stripe.Charge) {
  console.log("Processing charge.refunded:", charge.id);

  const { data: payment } = await supabaseClient
    .from("payments")
    .select("*")
    .eq("stripe_charge_id", charge.id)
    .maybeSingle();

  if (!payment) {
    console.log("Payment not found for charge:", charge.id);
    return;
  }

  const refundedAmount = charge.amount_refunded;
  const isFullRefund = refundedAmount >= payment.gross_amount;

  await supabaseClient
    .from("payments")
    .update({
      status: isFullRefund ? "refunded" : payment.status,
      refunded_amount: refundedAmount,
      refund_reason: charge.refunds?.data?.[0]?.reason || "requested_by_customer",
    })
    .eq("id", payment.id);

  // Cancel any pending payout requests
  if (isFullRefund) {
    await supabaseClient
      .from("payout_requests")
      .update({ status: "cancelled" })
      .eq("payment_id", payment.id)
      .in("status", ["pending", "sent"]);
  }

  console.log("Refund processed for payment:", payment.id);
}

// Handle charge.dispute.created
async function handleDisputeCreated(dispute: Stripe.Dispute) {
  console.log("Processing charge.dispute.created:", dispute.id);

  const chargeId = dispute.charge as string;

  const { data: payment } = await supabaseClient
    .from("payments")
    .select("*")
    .eq("stripe_charge_id", chargeId)
    .maybeSingle();

  if (!payment) {
    console.log("Payment not found for dispute charge:", chargeId);
    return;
  }

  await supabaseClient
    .from("payments")
    .update({
      status: "disputed",
      dispute_id: dispute.id,
      dispute_reason: dispute.reason,
      dispute_status: dispute.status,
    })
    .eq("id", payment.id);

  // Cancel any pending payout requests
  await supabaseClient
    .from("payout_requests")
    .update({ status: "cancelled" })
    .eq("payment_id", payment.id)
    .in("status", ["pending", "sent"]);

  console.log("Dispute recorded for payment:", payment.id);

  // TODO: Send notification to admin about dispute
}

// Handle charge.dispute.closed
async function handleDisputeClosed(dispute: Stripe.Dispute) {
  console.log("Processing charge.dispute.closed:", dispute.id);

  const { data: payment } = await supabaseClient
    .from("payments")
    .select("*")
    .eq("dispute_id", dispute.id)
    .maybeSingle();

  if (!payment) return;

  // Update dispute status
  await supabaseClient
    .from("payments")
    .update({
      dispute_status: dispute.status,
      // If dispute won, restore to paid status
      status: dispute.status === "won" ? "paid" : payment.status,
    })
    .eq("id", payment.id);

  // If dispute was won, re-trigger payout
  if (dispute.status === "won") {
    const { data: agreement } = await supabaseClient
      .from("binding_agreements")
      .select("*, conversations(*)")
      .eq("id", payment.agreement_id)
      .single();

    if (agreement) {
      await triggerPayoutRequest({
        agreement_id: payment.agreement_id,
        conversation_id: payment.conversation_id,
        freelancer_id: payment.freelancer_id,
        gross_amount: payment.gross_amount.toString(),
        platform_fee: payment.platform_fee.toString(),
        net_amount: payment.net_amount.toString(),
        customer_name: payment.customer_name,
        customer_email: payment.customer_email,
      });
    }
  }
}

// Trigger payout request to external payroll company
async function triggerPayoutRequest(metadata: Record<string, string>) {
  console.log("Triggering payout request for agreement:", metadata.agreement_id);

  // Get payment record
  const { data: payment } = await supabaseClient
    .from("payments")
    .select("*")
    .eq("agreement_id", metadata.agreement_id)
    .eq("status", "paid")
    .maybeSingle();

  if (!payment) {
    console.log("No paid payment found for payout");
    return;
  }

  // Get freelancer details
  const { data: freelancer } = await supabaseClient
    .from("freelancer_profiles")
    .select("*")
    .eq("id", metadata.freelancer_id)
    .single();

  // Get assignment details
  const { data: conversation } = await supabaseClient
    .from("conversations")
    .select("*, assignments(*)")
    .eq("id", metadata.conversation_id)
    .single();

  // Build payload for external payroll company
  const payoutPayload = {
    payment_reference: payment.stripe_payment_intent_id,
    agreement_id: metadata.agreement_id,
    
    // Customer info
    customer: {
      name: payment.customer_name,
      email: payment.customer_email,
    },
    
    // Freelancer info
    freelancer: {
      id: freelancer?.id,
      name: freelancer?.full_name,
      email: freelancer?.email,
      phone: freelancer?.phone,
    },
    
    // Assignment info
    assignment: {
      id: conversation?.assignments?.id,
      title: conversation?.assignments?.title,
      description: conversation?.assignments?.description,
    },
    
    // Amount breakdown (in SEK, not öre)
    amounts: {
      gross: payment.gross_amount / 100,
      platform_fee: payment.platform_fee / 100,
      net: payment.net_amount / 100,
      currency: "SEK",
    },
    
    // Timestamps
    paid_at: payment.paid_at,
    created_at: new Date().toISOString(),
  };

  // Create payout request record
  const { data: payoutRequest, error } = await supabaseClient
    .from("payout_requests")
    .insert({
      payment_id: payment.id,
      status: "pending",
      request_payload: payoutPayload,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to create payout request:", error);
    return;
  }

  console.log("Payout request created:", payoutRequest.id);

  // Check if external API is configured
  const { data: apiSettings } = await supabaseClient
    .from("platform_settings")
    .select("value")
    .eq("key", "payroll_api_url")
    .single();

  if (!apiSettings?.value?.enabled || !apiSettings?.value?.url) {
    console.log("External payroll API not configured, keeping request pending");
    return;
  }

  // Send to external payroll company
  await sendPayoutToExternalApi(payoutRequest.id, payoutPayload, apiSettings.value.url);
}

// Send payout request to external API
async function sendPayoutToExternalApi(
  payoutRequestId: string,
  payload: Record<string, unknown>,
  apiUrl: string
) {
  try {
    console.log("Sending payout to external API:", apiUrl);

    const payrollApiKey = Deno.env.get("PAYROLL_API_KEY");
    if (!payrollApiKey) {
      throw new Error("PAYROLL_API_KEY is not configured - refusing to send unauthenticated payout");
    }
    if (!apiUrl.startsWith("https://")) {
      throw new Error("Payroll API URL must use HTTPS");
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${payrollApiKey}`,
      },
      body: JSON.stringify(payload),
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
          attempt_count: 1,
        })
        .eq("id", payoutRequestId);

      // Update payment status
      const { data: payoutRequest } = await supabaseClient
        .from("payout_requests")
        .select("payment_id")
        .eq("id", payoutRequestId)
        .single();

      if (payoutRequest) {
        await supabaseClient
          .from("payments")
          .update({ status: "sent_to_payroll" })
          .eq("id", payoutRequest.payment_id);
      }

      console.log("Payout sent successfully");
    } else {
      throw new Error(`API returned ${response.status}: ${JSON.stringify(responseData)}`);
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Failed to send payout:", errorMessage);

    // Update with error and schedule retry
    const { data: current } = await supabaseClient
      .from("payout_requests")
      .select("attempt_count, max_attempts")
      .eq("id", payoutRequestId)
      .single();

    const newAttemptCount = (current?.attempt_count || 0) + 1;
    const shouldRetry = newAttemptCount < (current?.max_attempts || 5);

    await supabaseClient
      .from("payout_requests")
      .update({
        status: shouldRetry ? "pending" : "failed",
        attempt_count: newAttemptCount,
        error_message: errorMessage,
        next_retry_at: shouldRetry
          ? new Date(Date.now() + Math.pow(2, newAttemptCount) * 60000).toISOString() // Exponential backoff
          : null,
      })
      .eq("id", payoutRequestId);
  }
}

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    console.error("No Stripe signature found");
    return new Response(JSON.stringify({ error: "No signature" }), { status: 400 });
  }

  const body = await req.text();
  let event: Stripe.Event;

  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      Deno.env.get("STRIPE_WEBHOOK_SECRET") || ""
    );
  } catch (err: unknown) {
    const errMessage = err instanceof Error ? err.message : "Unknown error";
    console.error("Webhook signature verification failed:", errMessage);
    return new Response(JSON.stringify({ error: "Invalid signature" }), { status: 400 });
  }

  console.log("Received webhook event:", event.type, event.id);

  let paymentId: string | undefined;
  let processed = false;
  let errorMessage: string | undefined;

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        processed = true;
        break;

      case "payment_intent.succeeded":
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        processed = true;
        break;

      case "charge.refunded":
        await handleChargeRefunded(event.data.object as Stripe.Charge);
        processed = true;
        break;

      case "charge.dispute.created":
        await handleDisputeCreated(event.data.object as Stripe.Dispute);
        processed = true;
        break;

      case "charge.dispute.closed":
        await handleDisputeClosed(event.data.object as Stripe.Dispute);
        processed = true;
        break;

      default:
        console.log("Unhandled event type:", event.type);
    }
  } catch (error: unknown) {
    console.error("Error processing webhook:", error);
    errorMessage = error instanceof Error ? error.message : "Unknown error";
  }

  // Log the webhook event
  await logWebhookEvent(
    event.id,
    event.type as string,
    event.data.object,
    paymentId,
    processed,
    errorMessage
  );

  return new Response(JSON.stringify({ received: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status: 200,
  });
});
