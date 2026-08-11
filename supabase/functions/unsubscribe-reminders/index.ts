import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { verifyUnsubscribe } from "../_shared/auth.ts";

const handler = async (req: Request): Promise<Response> => {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get("uid");
    const expires = Number(url.searchParams.get("exp") ?? "0");
    const signature = url.searchParams.get("sig") ?? "";

    // Require a valid HMAC signature so links cannot be forged for other users.
    const valid = userId ? await verifyUnsubscribe(userId, expires, signature) : false;

    if (!valid) {
      return new Response(
        buildHtml("Ogiltig länk", "Avregistreringslänken är ogiltig eller har upphört att gälla."),
        { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error } = await supabase
      .from("freelancer_profiles")
      .update({ unsubscribed_from_reminders: true })
      .eq("user_id", userId);

    if (error) {
      console.error("Unsubscribe error:", error);
      return new Response(buildHtml("Något gick fel", "Kunde inte avregistrera dig. Försök igen senare."), {
        status: 500,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    return new Response(
      buildHtml(
        "Avregistrerad ✓",
        "Du har avregistrerats från påminnelsemail. Du kommer inte att få fler påminnelser om abonnemang."
      ),
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error in unsubscribe-reminders:", error);
    return new Response(buildHtml("Fel", error.message), {
      status: 500,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
};

function buildHtml(title: string, message: string): string {
  return `
    <!DOCTYPE html>
    <html lang="sv">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} – Frilanshem</title>
      <style>
        body { margin: 0; padding: 0; background: #000; color: #fff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
        .card { background: #0a0a0a; border: 1px solid #222; border-radius: 16px; padding: 48px 32px; max-width: 480px; text-align: center; }
        h1 { font-size: 24px; margin: 0 0 12px; }
        p { color: #a0a0a0; font-size: 15px; line-height: 1.6; margin: 0 0 24px; }
        a { display: inline-block; background: #fff; color: #000; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="https://frilanshem.lovable.app">Tillbaka till Frilanshem</a>
      </div>
    </body>
    </html>
  `;
}

serve(handler);
