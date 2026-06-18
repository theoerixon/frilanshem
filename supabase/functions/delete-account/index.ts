import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Ingen auktorisering");
    const token = authHeader.replace("Bearer ", "");

    const { data: userData, error: userError } = await admin.auth.getUser(token);
    if (userError || !userData.user) throw new Error("Inte inloggad");
    const userId = userData.user.id;
    const email = userData.user.email;

    console.log(`[DELETE-ACCOUNT] Startar radering för ${email} (${userId})`);

    // 1. Hämta freelancer-profil
    const { data: profile } = await admin
      .from("freelancer_profiles")
      .select("id, avatar_url")
      .eq("user_id", userId)
      .maybeSingle();

    // 2. Avbryt eventuell aktiv Stripe-prenumeration
    try {
      const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
      if (stripeKey && email) {
        const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
        const customers = await stripe.customers.list({ email, limit: 1 });
        if (customers.data.length > 0) {
          const subs = await stripe.subscriptions.list({
            customer: customers.data[0].id,
            status: "all",
            limit: 20,
          });
          for (const s of subs.data) {
            if (s.status === "active" || s.status === "trialing" || s.status === "past_due") {
              await stripe.subscriptions.cancel(s.id);
            }
          }
        }
      }
    } catch (e) {
      console.error("[DELETE-ACCOUNT] Stripe-fel (ignoreras):", e);
    }

    if (profile?.id) {
      // 3. Radera avatar från storage
      try {
        const { data: avatarFiles } = await admin.storage.from("avatars").list(userId);
        if (avatarFiles && avatarFiles.length > 0) {
          await admin.storage
            .from("avatars")
            .remove(avatarFiles.map((f) => `${userId}/${f.name}`));
        }
      } catch (e) {
        console.error("[DELETE-ACCOUNT] Storage-fel (ignoreras):", e);
      }

      // 4. Radera all profilrelaterad data permanent
      const fId = profile.id;
      await admin.from("freelancer_categories").delete().eq("freelancer_id", fId);
      await admin.from("freelancer_subscriptions").delete().eq("freelancer_id", fId);
      await admin.from("freelancer_notification_preferences").delete().eq("freelancer_id", fId);
      await admin.from("monthly_assignment_usage").delete().eq("freelancer_id", fId);
      await admin.from("portfolio_items").delete().eq("freelancer_id", fId);
      await admin.from("freelancer_reviews").delete().eq("freelancer_id", fId);
      await admin.from("payout_requests").delete().eq("freelancer_id", fId);
      // Anonymisera tilldelade uppdrag istället för att radera (för kundens historik)
      await admin
        .from("assignments")
        .update({ assigned_freelancer_id: null })
        .eq("assigned_freelancer_id", fId);
      await admin.from("freelancer_profiles").delete().eq("id", fId);
    }

    // 5. Radera roller
    await admin.from("user_roles").delete().eq("user_id", userId);

    // 6. Radera auth-användaren permanent (kaskaderar via ON DELETE CASCADE)
    const { error: delErr } = await admin.auth.admin.deleteUser(userId);
    if (delErr) throw delErr;

    console.log(`[DELETE-ACCOUNT] Konto raderat permanent: ${email}`);

    return new Response(
      JSON.stringify({ success: true, message: "Kontot har raderats permanent" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (err: any) {
    console.error("[DELETE-ACCOUNT] Fel:", err);
    return new Response(
      JSON.stringify({ success: false, error: err.message || "Okänt fel" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
    );
  }
});
