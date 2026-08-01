import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listOpenAssignments from "./tools/list-open-assignments";
import getAssignment from "./tools/get-assignment";
import listMyAssignments from "./tools/list-my-assignments";
import getMyProfile from "./tools/get-my-profile";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "frilanshem",
  title: "Frilanshem",
  version: "0.1.0",
  instructions:
    "Verktyg för Frilanshem – plattformen som kopplar ihop kunder med frilansare. Använd `list_open_assignments` för att se lediga uppdrag, `get_assignment` för detaljer, `list_my_assignments` för den inloggade frilansarens uppdrag och `get_my_profile` för profil, kategorier och abonnemang.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listOpenAssignments, getAssignment, listMyAssignments, getMyProfile],
});
