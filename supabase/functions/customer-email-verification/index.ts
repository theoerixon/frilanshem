import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
// Customer identity is derived from the stored request, never a submitted email.
import { adminClient, customerEmailForCode, hashSecret, randomSecret } from "../_shared/customer-verification.ts";
import { premiumCodeEmail } from "../_shared/premium-email.ts";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    if (typeof body.code !== "string" || !/^[A-Z0-9]{6,12}$/.test(body.code)) return json({ error: "Invalid code" }, 400);
    const db = adminClient();
    const email = await customerEmailForCode(db, body.code);
    if (!email) return json({ error: "Not found" }, 404);
    if (body.action === "send") {
      // One code per customer per minute prevents unwanted email floods.
      const { count } = await db.from("customer_email_verifications").select("id", { count: "exact", head: true }).eq("email", email).gt("expires_at", new Date(Date.now() + 9 * 60000).toISOString());
      if ((count ?? 0) > 0) return json({ error: "Vänta en minut innan du begär en ny kod." }, 429);
      const bytes = crypto.getRandomValues(new Uint32Array(1));
      // Rejection sampling avoids modulo bias.
      while (bytes[0] >= 4294000000) crypto.getRandomValues(bytes);
      const otp = String(bytes[0] % 1000000).padStart(6, "0");
      const id = crypto.randomUUID();
      const { error } = await db.from("customer_email_verifications").insert({ id, email, otp_hash: await hashSecret(`${id}:${otp}`), expires_at: new Date(Date.now() + 10 * 60000).toISOString() });
      if (error) throw error;
      // Reuse transactional unsubscribe token required by the managed queue.
      let { data: unsub } = await db.from("email_unsubscribe_tokens").select("token").eq("email", email).maybeSingle();
      if (!unsub) {
        await db.from("email_unsubscribe_tokens").upsert({ email, token: crypto.randomUUID() }, { onConflict: "email", ignoreDuplicates: true });
        ({ data: unsub } = await db.from("email_unsubscribe_tokens").select("token").eq("email", email).single());
      }
      if (!unsub?.token) throw new Error("Email unavailable");
      const messageId = crypto.randomUUID();
      const html = premiumCodeEmail("Bekräfta din e-postadress", "Ange koden i Frilanshem för att godkänna eller skriva under ditt uppdrag.", otp, "Koden gäller i 10 minuter. Dela den inte med någon.");
      const { error: queued } = await db.rpc("enqueue_email", { queue_name: "transactional_emails", payload: {
        message_id: messageId, idempotency_key: `customer-verification-${id}`, to: email, from: "Frilanshem <noreply@notify.frilanshem.se>",
        subject: "Bekräfta din e-postadress – Frilanshem", html, text: `Din verifieringskod: ${otp}. Giltig i 10 minuter.`,
        template_name: "customer_verification", unsubscribe_token: unsub.token,
      } });
      if (queued) throw queued;
      return json({ challengeId: id });
    }
    if (body.action === "verify") {
      if (typeof body.challengeId !== "string" || !/^[a-f0-9-]{36}$/i.test(body.challengeId) || typeof body.otp !== "string" || !/^\d{6}$/.test(body.otp)) return json({ error: "Invalid verification" }, 400);
      const session = randomSecret();
      const { data, error } = await db.rpc("consume_customer_email_verification", {
        p_id: body.challengeId, p_email: email, p_otp_hash: await hashSecret(`${body.challengeId}:${body.otp}`), p_session_hash: await hashSecret(session),
      });
      if (error || !data) return json({ error: "Koden är felaktig, använd eller har gått ut." }, 400);
      return json({ verificationToken: session });
    }
    return json({ error: "Invalid action" }, 400);
  } catch { return json({ error: "Kunde inte verifiera e-postadressen." }, 500); }
});
