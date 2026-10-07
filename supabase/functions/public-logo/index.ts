import { adminClient } from "../_shared/customer-verification.ts";
// Only this fixed branding object is public; no user-controlled storage path.
Deno.serve(async req => {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response(null, { status: 405 });
  const { data, error } = await adminClient().storage.from("avatars").download("logo.png");
  if (error || !data) return new Response(null, { status: 404 });
  return new Response(req.method === "HEAD" ? null : data, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
});
