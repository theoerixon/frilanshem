import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_my_assignments",
  title: "Mina uppdrag",
  description:
    "List the assignments (uppdrag) assigned to the signed-in freelancer, optionally filtered by status.",
  inputSchema: {
    status: z.string().optional().describe("Filter by assignment status, e.g. 'accepted' or 'completed'."),
    limit: z.number().int().optional().describe("Max number of assignments to return (default 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ status, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);

    const { data: profile, error: profileError } = await supabase
      .from("freelancer_profiles")
      .select("id")
      .eq("user_id", ctx.getUserId())
      .maybeSingle();

    if (profileError) return { content: [{ type: "text", text: profileError.message }], isError: true };
    if (!profile) {
      return { content: [{ type: "text", text: "Ingen frilansprofil hittades för detta konto." }], isError: true };
    }

    let query = supabase
      .from("assignments")
      .select("*")
      .eq("assigned_freelancer_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit ?? 20, 1), 50));

    if (status) query = query.eq("status", status as never);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { assignments: data ?? [] },
    };
  },
});
