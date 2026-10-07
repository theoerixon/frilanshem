import { adminClient } from "../_shared/customer-verification.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
// Only this fixed branding object is public; no user-controlled storage path.
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "HEAD") return new Response(null, { status: 405, headers: corsHeaders });
  const { data, error } = await adminClient().storage.from("avatars").download("logo.png");
  if (error || !data) return new Response(null, { status: 404, headers: corsHeaders });
  return new Response(req.method === "HEAD" ? null : data, { headers: { ...corsHeaders, "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
});
