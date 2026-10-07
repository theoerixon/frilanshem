// Deprecated: use Cloud Auth confirmation links.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
Deno.serve((req) => req.method === "OPTIONS"
  ? new Response("ok", { headers: corsHeaders })
  : new Response(JSON.stringify({ error: "link_required", message: "Begär en ny säker mejllänk på inloggningssidan." }), {
    status: 410, headers: { ...corsHeaders, "Content-Type": "application/json" },
  }));
