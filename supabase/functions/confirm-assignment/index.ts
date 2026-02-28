import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token");

    if (!token) {
      return new Response(renderPage("Ogiltig länk", "Ingen bekräftelsetoken hittades.", false), {
        status: 400,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Find assignment by token
    const { data: assignment, error: findError } = await supabase
      .from("assignments")
      .select("id, title, status, confirmed_at")
      .eq("confirmation_token", token)
      .single();

    if (findError || !assignment) {
      return new Response(renderPage("Länk ogiltig", "Denna bekräftelselänk är ogiltig eller har redan använts.", false), {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (assignment.confirmed_at) {
      return new Response(renderPage("Redan bekräftat", `Uppdraget "${assignment.title}" har redan bekräftats.`, true), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (assignment.status === "expired") {
      return new Response(renderPage("Uppdraget har utgått", "Tyvärr har detta uppdrag redan tagits bort. Du kan skapa ett nytt uppdrag via vår hemsida.", false), {
        status: 410,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    // Confirm: reset expiration for another 7 days
    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const { error: updateError } = await supabase
      .from("assignments")
      .update({
        confirmed_at: new Date().toISOString(),
        confirmation_sent_at: null,
        confirmation_token: null,
        expires_at: newExpiresAt,
      })
      .eq("id", assignment.id);

    if (updateError) {
      console.error("Error confirming assignment:", updateError);
      return new Response(renderPage("Något gick fel", "Kunde inte bekräfta uppdraget. Försök igen senare.", false), {
        status: 500,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    // Reset confirmed_at to null so the cycle can repeat
    await supabase
      .from("assignments")
      .update({ confirmed_at: null })
      .eq("id", assignment.id);

    return new Response(renderPage("Bekräftat!", `Ditt uppdrag "${assignment.title}" är nu aktivt i ytterligare 7 dagar.`, true), {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  } catch (error: any) {
    console.error("Error in confirm-assignment:", error);
    return new Response(renderPage("Fel", "Ett oväntat fel uppstod.", false), {
      status: 500,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
});

function renderPage(title: string, message: string, success: boolean): string {
  const color = success ? "#22c55e" : "#ef4444";
  const icon = success ? "✓" : "✗";
  return `
    <!DOCTYPE html>
    <html lang="sv">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} - Frilanshem</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #000; color: #fff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .card { background: #0a0a0a; border: 1px solid #222; border-radius: 20px; padding: 48px 32px; max-width: 480px; width: 100%; text-align: center; }
        .icon { width: 64px; height: 64px; border-radius: 50%; background: ${color}20; color: ${color}; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: bold; margin: 0 auto 24px; }
        h1 { font-size: 24px; margin-bottom: 12px; }
        p { color: #a0a0a0; font-size: 15px; line-height: 1.7; margin-bottom: 28px; }
        a { display: inline-block; background: #fff; color: #000; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 14px; }
        a:hover { background: #e0e0e0; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">${icon}</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="https://frilanshem.lovable.app">Gå till Frilanshem →</a>
      </div>
    </body>
    </html>
  `;
}
