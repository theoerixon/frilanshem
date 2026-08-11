import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

/**
 * Shared authentication / authorization helpers for edge functions.
 */

export function escapeHtml(text: unknown): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function bearer(req: Request): string | null {
  const header = req.headers.get("Authorization") || req.headers.get("authorization");
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

/**
 * True when the request comes from trusted server-side code:
 * either the service-role key or the shared INTERNAL_API_KEY secret.
 */
export function isInternalRequest(req: Request): boolean {
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const internalKey = Deno.env.get("INTERNAL_API_KEY");

  const token = bearer(req);
  if (serviceKey && token && token === serviceKey) return true;

  const provided = req.headers.get("x-internal-key");
  if (internalKey && provided && provided === internalKey) return true;

  return false;
}

export interface AuthedUser {
  id: string;
  email: string | null;
}

/**
 * Resolves the authenticated user from the request JWT.
 * Returns null when there is no valid user token.
 */
export async function getAuthUser(req: Request): Promise<AuthedUser | null> {
  const token = bearer(req);
  if (!token) return null;

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  // The service-role key is not a user token.
  if (serviceKey && token === serviceKey) return null;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } },
  );

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;

  return { id: data.user.id, email: data.user.email ?? null };
}

export function unauthorized(corsHeaders: Record<string, string>, message = "Unauthorized") {
  return new Response(JSON.stringify({ error: message }), {
    status: 401,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function forbidden(corsHeaders: Record<string, string>, message = "Forbidden") {
  return new Response(JSON.stringify({ error: message }), {
    status: 403,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/**
 * HMAC-signed unsubscribe links so a raw user id cannot be guessed/enumerated.
 */
const encoder = new TextEncoder();

async function hmacKey(): Promise<CryptoKey> {
  const secret = Deno.env.get("UNSUBSCRIBE_SIGNING_SECRET") ?? "";
  return await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function signUnsubscribe(userId: string, expiresAt: number): Promise<string> {
  const key = await hmacKey();
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(`${userId}.${expiresAt}`));
  return toHex(sig);
}

export async function verifyUnsubscribe(
  userId: string,
  expiresAt: number,
  signature: string,
): Promise<boolean> {
  if (!Deno.env.get("UNSUBSCRIBE_SIGNING_SECRET")) return false;
  if (!userId || !expiresAt || !signature) return false;
  if (Date.now() > expiresAt) return false;
  const expected = await signUnsubscribe(userId, expiresAt);
  return expected === signature;
}
