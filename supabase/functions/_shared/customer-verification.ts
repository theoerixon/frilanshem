// Server-only email identity verification.
import { createClient } from "npm:@supabase/supabase-js@2";
export async function hashSecret(value: string): Promise<string> {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))), b => b.toString(16).padStart(2, "0")).join("");
}
export function randomSecret(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
}
export function adminClient() {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
}
export async function customerEmailForCode(db: any, code: string): Promise<string | null> {
  if (!/^[A-Z0-9]{6,12}$/.test(code)) return null;
  for (const table of ["customer_request_conversations", "conversations"]) {
    const { data, error } = await db.from(table).select("customer_email").eq("unique_code", code).maybeSingle();
    if (!error && data?.customer_email) return data.customer_email.trim().toLowerCase();
  }
  return null;
}
export async function verifiedCustomer(db: any, code: string, token: unknown): Promise<boolean> {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return false;
  const email = await customerEmailForCode(db, code);
  if (!email) return false;
  const { data } = await db.from("customer_email_verifications").select("id").eq("session_hash", await hashSecret(token))
    .eq("email", email).not("verified_at", "is", null).gt("session_expires_at", new Date().toISOString()).maybeSingle();
  return !!data;
}
export const verificationRequired = (headers: Record<string, string>) => new Response(JSON.stringify({ error: "verification_required", message: "Verifiera din e-postadress före godkännande." }), { status: 403, headers: { ...headers, "Content-Type": "application/json" } });
