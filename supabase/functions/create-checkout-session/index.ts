import { trustedOrigin } from "../_shared/trusted-origin.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CheckoutRequest {
  agreementId: string;
  conversationCode: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { agreementId, conversationCode } = await req.json() as CheckoutRequest;

    if (!agreementId || !conversationCode) {
      throw new Error("Missing required parameters: agreementId and conversationCode");
    }

    console.log("Creating checkout session for agreement:", agreementId);

    // Get agreement details
    const { data: agreement, error: agreementError } = await supabaseClient
      .from("binding_agreements")
      .select(`
        *,
        conversations (
          id,
          unique_code,
          customer_name,
          customer_email,
          freelancer_id,
          assignment_id,
          assignments (
            id,
            title,
            description,
            company_name
          ),
          freelancer_profiles (
            id,
            full_name,
            email
          )
        )
      `)
      .eq("id", agreementId)
      .single();

    if (agreementError || !agreement) {
      console.error("Agreement error:", agreementError);
      throw new Error("Agreement not found");
    }

    // Verify conversation code matches
    if (agreement.conversations.unique_code !== conversationCode) {
      throw new Error("Invalid conversation code");
    }

    // Check if agreement is signed
    if (agreement.status !== "signed") {
      throw new Error("Agreement must be signed before payment");
    }

    // Check if payment already exists
    const { data: existingPayment } = await supabaseClient
      .from("payments")
      .select("id, status")
      .eq("agreement_id", agreementId)
      .not("status", "eq", "failed")
      .maybeSingle();

    if (existingPayment) {
      throw new Error("Payment already exists for this agreement");
    }

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Calculate amounts (convert from SEK to öre)
    const grossAmountOre = Math.round(agreement.final_amount * 100);
    
    // Get platform fee percentage from settings
    const { data: feeSettings } = await supabaseClient
      .from("platform_settings")
      .select("value")
      .eq("key", "platform_fee_percentage")
      .single();

    const feePercentage = feeSettings?.value?.default || 10;
    const platformFeeOre = Math.round(grossAmountOre * (feePercentage / 100));
    const netAmountOre = grossAmountOre - platformFeeOre;

    const conversation = agreement.conversations;
    const assignment = conversation.assignments;
    const freelancer = conversation.freelancer_profiles;

    // Check if customer already exists in Stripe
    const customers = await stripe.customers.list({
      email: conversation.customer_email,
      limit: 1,
    });

    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }

    // Create Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : conversation.customer_email,
      payment_method_types: ["card", "klarna"],
      line_items: [
        {
          price_data: {
            currency: "sek",
            product_data: {
              name: `Uppdrag: ${assignment.title}`,
              description: `Frilansare: ${freelancer.full_name}\n${assignment.description?.substring(0, 200) || ""}`,
              metadata: {
                assignment_id: assignment.id,
                freelancer_id: freelancer.id,
              },
            },
            unit_amount: grossAmountOre,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${trustedOrigin(req)}/kund?code=${conversationCode}&payment=success`,
      cancel_url: `${trustedOrigin(req)}/kund?code=${conversationCode}&payment=cancelled`,
      metadata: {
        agreement_id: agreementId,
        conversation_id: conversation.id,
        freelancer_id: freelancer.id,
        customer_email: conversation.customer_email,
        customer_name: conversation.customer_name,
        gross_amount: grossAmountOre.toString(),
        platform_fee: platformFeeOre.toString(),
        net_amount: netAmountOre.toString(),
        currency: "sek",
      },
      payment_intent_data: {
        metadata: {
          agreement_id: agreementId,
          conversation_id: conversation.id,
          freelancer_id: freelancer.id,
          gross_amount: grossAmountOre.toString(),
          platform_fee: platformFeeOre.toString(),
          net_amount: netAmountOre.toString(),
        },
      },
      locale: "sv",
    });

    console.log("Checkout session created:", session.id);

    // Create payment record in pending status
    const { data: payment, error: paymentError } = await supabaseClient
      .from("payments")
      .insert({
        conversation_id: conversation.id,
        agreement_id: agreementId,
        freelancer_id: freelancer.id,
        stripe_checkout_session_id: session.id,
        gross_amount: grossAmountOre,
        platform_fee: platformFeeOre,
        net_amount: netAmountOre,
        customer_name: conversation.customer_name,
        customer_email: conversation.customer_email,
        status: "pending",
      })
      .select()
      .single();

    if (paymentError) {
      console.error("Payment record error:", paymentError);
      // Don't fail the checkout - the webhook will handle creating the record if needed
    } else {
      console.log("Payment record created:", payment.id);
    }

    return new Response(
      JSON.stringify({ 
        url: session.url,
        sessionId: session.id,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Checkout error:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
