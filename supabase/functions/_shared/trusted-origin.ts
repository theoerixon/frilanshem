// Exact application destinations only.
const origins = new Set([
  "https://frilanshem.se", "https://www.frilanshem.se", "https://frilanshem.lovable.app",
  "https://id-preview--b3cb9f5b-5a41-4a39-a324-b29725563d40.lovable.app",
]);
export function trustedOrigin(req: Request): string {
  const origin = req.headers.get("origin");
  return origin && origins.has(origin) ? origin : "https://frilanshem.se";
}
