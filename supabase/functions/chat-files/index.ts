import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
// Storage issues upload tickets only after conversation authorization.
import { getAuthUser } from "../_shared/auth.ts";
import { adminClient } from "../_shared/customer-verification.ts";
import { resolveConversation } from "../_shared/private-files.ts";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const types: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp", "application/pdf": "pdf", "application/msword": "doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx" };
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    if (typeof body.code !== "string" || !/^[A-Z0-9]{6,12}$/.test(body.code) || !types[body.contentType]) return json({ error: "Invalid upload" }, 400);
    const db = adminClient();
    const conversation = await resolveConversation(db, body.code);
    if (!conversation) return json({ error: "Not found" }, 404);
    if (body.senderType === "freelancer") {
      const user = await getAuthUser(req);
      if (!user) return json({ error: "Unauthorized" }, 401);
      const { data: profile } = await db.from("freelancer_profiles").select("id").eq("user_id", user.id).maybeSingle();
      if (profile?.id !== conversation.freelancer_id) return json({ error: "Forbidden" }, 403);
    } else if (body.senderType !== "customer") return json({ error: "Invalid sender" }, 400);
    const path = `${conversation.id}/${crypto.randomUUID()}.${types[body.contentType]}`;
    const { data, error } = await db.storage.from("chat-attachments").createSignedUploadUrl(path);
    if (error || !data) return json({ error: "Upload unavailable" }, 500);
    return json({ path, token: data.token });
  } catch { return json({ error: "Upload unavailable" }, 500); }
});
