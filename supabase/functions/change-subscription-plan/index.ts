import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PRICES: Record<string, string> = {
  bas: "price_1T0VTlGzrFFVywTFpMsWKPKk",
  pro: "price_1T0VUuGzrFFVywTFqJkYvJZ1",
  premium: "price_1T0VWhGzrFFVywTFggg2DC5M",
};
const RANK: Record<string, number> = { bas: 0, pro: 1, premium: 2 };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const body = await req.json().catch(() => ({}));
    const plan = typeof body?.plan === "string" ? body.plan : "";
    if (!PRICES[plan]) return json({ error: "Ogiltig plan" }, 400);

    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false } });
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    if (!token) return json({ error: "Not authenticated" }, 401);
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user?.email) return json({ error: "Not authenticated" }, 401);

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: userData.user.email, limit: 1 });
    if (!customers.data.length) return json({ error: "Inget abonnemang hittades" }, 404);
    const customer = customers.data[0];

    const subs = await stripe.subscriptions.list({ customer: customer.id, limit: 10 });
    const sub = subs.data.find((s) => s.status === "active" || s.status === "trialing");
    if (!sub) return json({ error: "Inget aktivt abonnemang" }, 404);
    if (sub.cancel_at_period_end) return json({ error: "Återaktivera abonnemanget innan du byter plan" }, 409);

    // Step "setup": create a SetupIntent so the user can add a card in-app.
    if (body?.step === "setup") {
      // Card (incl. Apple Pay / Google Pay) + Klarna; fall back to card if Klarna isn't enabled.
      const createSi = (types: string[]) => stripe.setupIntents.create({
        customer: customer.id,
        payment_method_types: types,
        usage: "off_session",
        metadata: { plan, purpose: "change_plan" },
      });
      const si = await createSi(["card", "klarna"]).catch((e) => {
        console.warn("Klarna unavailable, falling back to card:", e?.message);
        return createSi(["card"]);
      });
      return json({ clientSecret: si.client_secret, type: "setup", customerId: customer.id });
    }

    // Optional freshly saved payment method: must belong to this customer.
    let pmId = typeof body?.paymentMethodId === "string" ? body.paymentMethodId : "";
    if (!pmId && typeof body?.setupIntentId === "string" && body.setupIntentId) {
      const si = await stripe.setupIntents.retrieve(body.setupIntentId);
      if (si.customer !== customer.id || si.status !== "succeeded") return json({ error: "Ogiltig betalmetod" }, 400);
      pmId = typeof si.payment_method === "string" ? si.payment_method : si.payment_method?.id ?? "";
    }
    if (pmId) {
      const pm = await stripe.paymentMethods.retrieve(pmId);
      if (pm.customer !== customer.id) return json({ error: "Ogiltigt betalkort" }, 400);
      await stripe.customers.update(customer.id, { invoice_settings: { default_payment_method: pmId } });
      await stripe.subscriptions.update(sub.id, { default_payment_method: pmId });
    }

    const item = sub.items.data[0];
    const currentPlan = Object.keys(PRICES).find((k) => PRICES[k] === item.price.id);
    if (currentPlan === plan) return json({ error: "Du har redan den planen" }, 409);

    const isUpgrade = currentPlan ? RANK[plan] > RANK[currentPlan] : true;
    const trialing = sub.status === "trialing";

    const hasPaymentMethod = Boolean(
      pmId || sub.default_payment_method ||
      (customer as Stripe.Customer).invoice_settings?.default_payment_method ||
      (customer as Stripe.Customer).default_source,
    );
    const chargesNow = (trialing && plan === "premium") || (!trialing && isUpgrade);
    if (chargesNow && !hasPaymentMethod) {
      return json({ needsPaymentMethod: true });
    }


    if (trialing && plan === "premium") {
      // Premium has no trial: end trial now and charge immediately. Fails (no change) if payment fails.
      await stripe.subscriptions.update(sub.id, {
        items: [{ id: item.id, price: PRICES[plan] }],
        trial_end: "now",
        proration_behavior: "none",
        payment_behavior: "error_if_incomplete",
        metadata: { ...sub.metadata, plan },
      });
    } else if (trialing) {
      // Standard <-> Pro during trial: keep the original trial end date.
      await stripe.subscriptions.update(sub.id, {
        items: [{ id: item.id, price: PRICES[plan] }],
        ...(sub.trial_end ? { trial_end: sub.trial_end } : {}),
        proration_behavior: "none",
        metadata: { ...sub.metadata, plan },
      });
    } else {
      await stripe.subscriptions.update(sub.id, {
        items: [{ id: item.id, price: PRICES[plan] }],
        // Upgrade: charge the difference now. Downgrade: credit applied to next invoice.
        proration_behavior: isUpgrade ? "always_invoice" : "create_prorations",
        payment_behavior: "pending_if_incomplete",
        metadata: { ...sub.metadata, plan },
      });
    }

    console.log(`[CHANGE-PLAN] ${currentPlan} -> ${plan}`);
    return json({ success: true, plan, upgrade: isUpgrade });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CHANGE-PLAN] Error:", msg);
    return json({ error: "Kunde inte byta plan" }, 500);
  }
});
