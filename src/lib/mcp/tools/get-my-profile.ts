import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_my_profile",
  title: "Min profil",
  description:
    "Get the signed-in freelancer's Frilanshem profile, verified categories and subscription status.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);

    const { data: profile, error } = await supabase
      .from("freelancer_profiles")
      .select("id,full_name,email,phone,bio,is_verified,created_at")
      .eq("user_id", ctx.getUserId())
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!profile) {
      return { content: [{ type: "text", text: "Ingen frilansprofil hittades för detta konto." }], isError: true };
    }

    const [{ data: categories }, { data: subscription }] = await Promise.all([
      supabase.from("freelancer_categories").select("category,is_verified").eq("freelancer_id", profile.id),
      supabase
        .from("freelancer_subscriptions")
        .select("*")
        .eq("freelancer_id", profile.id)
        .maybeSingle(),
    ]);

    const result = { profile, categories: categories ?? [], subscription: subscription ?? null };
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
      structuredContent: result,
    };
  },
});
