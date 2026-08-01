import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_open_assignments",
  title: "Lista öppna uppdrag",
  description:
    "List open assignments (uppdrag) currently available on Frilanshem, optionally filtered by category, county or city.",
  inputSchema: {
    category: z.string().optional().describe("Filter by required category, e.g. 'Hemstäd'."),
    county: z.string().optional().describe("Filter by county (län)."),
    city: z.string().optional().describe("Filter by city."),
    limit: z.number().int().optional().describe("Max number of assignments to return (default 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ category, county, city, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("assignments_public")
      .select(
        "id,title,description,required_category,budget_range,timeline,deadline,city,municipality,county,requester_type,company_name,status,created_at",
      )
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit ?? 20, 1), 50));

    if (category) query = query.eq("required_category", category);
    if (county) query = query.eq("county", county);
    if (city) query = query.eq("city", city);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { assignments: data ?? [] },
    };
  },
});
