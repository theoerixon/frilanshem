// Legacy link handler: old emails point here. Redirect to the app page that performs the extension.
Deno.serve((req) => {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  return new Response(null, {
    status: 302,
    headers: { Location: `https://frilanshem.se/uppdrag/forlang?token=${encodeURIComponent(token)}` },
  });
});
