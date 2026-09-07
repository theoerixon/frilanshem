import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { getAuthUser, isInternalRequest, unauthorized, forbidden } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AcceptPayload {
  assignmentId: string;
}

function escapeHtml(text: string): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const LOGO_URL = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png";

const wrap = (title: string, body: string) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#000;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
        <tr><td style="background:#000;border-radius:16px 16px 0 0;padding:40px 32px;text-align:center;border-bottom:1px solid #222;">
          <img src="${LOGO_URL}" alt="Frilanshem" style="height:48px;margin-bottom:12px;" />
          <p style="color:#fff;font-size:16px;font-weight:700;margin:0 0 8px;">Frilanshem</p>
          <p style="color:#999;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;margin:0;font-weight:500;">Din väg till rätt frilansare</p>
        </td></tr>
        <tr><td style="background:#0a0a0a;padding:40px 32px;">
          <h1 style="font-size:24px;color:#fff;margin:0 0 8px;font-weight:700;">${title}</h1>
          ${body}
        </td></tr>
        <tr><td style="background:#000;border-radius:0 0 16px 16px;padding:24px 32px;text-align:center;border-top:1px solid #222;">
          <p style="margin:0 0 4px;color:#fff;font-size:14px;font-weight:600;">Frilanshem</p>
          <p style="margin:0;color:#666;font-size:12px;letter-spacing:1px;text-transform:uppercase;">Din väg till rätt frilansare</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const contactCard = (label: string, name: string, email: string, phone: string | null) => `
  <div style="background:#151515;border:1px solid #2a2a2a;border-radius:12px;padding:22px;margin-bottom:22px;">
    <p style="margin:0 0 14px;color:#888;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">${escapeHtml(label)}</p>
    <table cellpadding="0" cellspacing="0" style="width:100%;">
      <tr><td style="padding:6px 0;color:#888;font-size:14px;width:90px;">Namn</td><td style="padding:6px 0;color:#fff;font-size:15px;font-weight:600;">${escapeHtml(name)}</td></tr>
      <tr><td style="padding:6px 0;color:#888;font-size:14px;">E-post</td><td style="padding:6px 0;font-size:14px;"><a href="mailto:${escapeHtml(email)}" style="color:#fff;text-decoration:underline;">${escapeHtml(email)}</a></td></tr>
      ${phone ? `<tr><td style="padding:6px 0;color:#888;font-size:14px;">Telefon</td><td style="padding:6px 0;font-size:14px;"><a href="tel:${escapeHtml(phone.replace(/\s+/g, ""))}" style="color:#fff;text-decoration:underline;">${escapeHtml(phone)}</a></td></tr>` : ""}
    </table>
  </div>`;

const presentationCard = (name: string, bio: string, cvLink?: string | null, cvLabel?: string | null) => `
  <div style="background:#151515;border:1px solid #2a2a2a;border-radius:12px;padding:22px;margin-bottom:22px;">
    <p style="margin:0 0 8px;color:#888;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">Om frilansaren</p>
    <p style="margin:0 0 12px;color:#fff;font-size:16px;font-weight:600;">${escapeHtml(name)}</p>
    ${bio ? `<p style="margin:0;color:#a0a0a0;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(bio)}</p>` : ""}
    ${cvLink ? `<p style="margin:16px 0 0;"><a href="${escapeHtml(cvLink)}" style="display:inline-block;background:#1f1f1f;border:1px solid #333;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600;">📄 ${escapeHtml(cvLabel || "Visa CV")}</a></p>` : ""}
  </div>`;

const assignmentCard = (title: string, description: string) => `
  <div style="background:#151515;border:1px solid #2a2a2a;border-radius:12px;padding:22px;margin-bottom:22px;">
    <p style="margin:0 0 8px;color:#888;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">Uppdrag</p>
    <p style="margin:0 0 12px;color:#fff;font-size:16px;font-weight:600;">${escapeHtml(title)}</p>
    <p style="margin:0;color:#a0a0a0;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(description)}</p>
  </div>`;

async function sendMail(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) {
    console.error("RESEND_API_KEY not configured");
    return { ok: false };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "Frilanshem <noreply@frilanshem.se>",
      to: [to],
      subject,
      html,
    }),
  });
  if (!res.ok) {
    console.error("Resend error:", await res.text());
    return { ok: false };
  }
  return { ok: true };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Endast interna anrop eller den tilldelade frilansaren får trigga dessa mejl.
    const internal = isInternalRequest(req);
    const authUser = internal ? null : await getAuthUser(req);
    if (!internal && !authUser) return unauthorized(corsHeaders);

    const { assignmentId }: AcceptPayload = await req.json();
    if (!assignmentId || !/^[0-9a-fA-F-]{36}$/.test(String(assignmentId))) {
      return new Response(JSON.stringify({ error: "Invalid request" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: assignment, error: aErr } = await supabase
      .from("assignments")
      .select("id, title, description, company_name, contact_email, contact_phone, assigned_freelancer_id")
      .eq("id", assignmentId)
      .single();

    if (aErr || !assignment) {
      return new Response(JSON.stringify({ error: "Assignment not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!assignment.assigned_freelancer_id) {
      return new Response(JSON.stringify({ error: "Assignment not accepted yet" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!internal) {
      const { data: callerProfile } = await supabase
        .from("freelancer_profiles")
        .select("id")
        .eq("user_id", authUser!.id)
        .maybeSingle();

      if (!callerProfile || callerProfile.id !== assignment.assigned_freelancer_id) {
        return forbidden(corsHeaders, "Not allowed");
      }
    }


    const { data: freelancer, error: fErr } = await supabase
      .from("freelancer_profiles")
      .select("full_name, email, phone, bio, cv_url, cv_file_name")
      .eq("id", assignment.assigned_freelancer_id)
      .single();

    if (fErr || !freelancer) {
      return new Response(JSON.stringify({ error: "Freelancer not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Resolve CV link: external link as-is, uploaded file as a time-limited signed URL (30 days)
    let cvLink: string | null = null;
    let cvLabel: string | null = null;
    const rawCv = freelancer.cv_url ? String(freelancer.cv_url).trim() : "";
    if (rawCv) {
      if (/^https?:\/\//i.test(rawCv)) {
        cvLink = rawCv;
        cvLabel = "Visa CV (länk)";
      } else {
        const { data: signed, error: signErr } = await supabase.storage
          .from("cv-files")
          .createSignedUrl(rawCv, 60 * 60 * 24 * 30);
        if (signErr) {
          console.error("Failed to sign CV url:", signErr.message);
        } else if (signed?.signedUrl) {
          cvLink = signed.signedUrl;
          cvLabel = freelancer.cv_file_name ? `Ladda ner ${freelancer.cv_file_name}` : "Ladda ner CV";
        }
      }
    }

    const customerName = assignment.company_name || "Uppdragsgivare";
    const customerEmail = assignment.contact_email;
    const customerPhone = assignment.contact_phone || null;
    const title = assignment.title || "Uppdrag";
    const description = assignment.description || "";

    // ---- Email to customer ----
    const customerHtml = wrap(
      "🎉 Din frilansare är matchad!",
      `
      <p style="color:#a0a0a0;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Hej <strong style="color:#fff;">${escapeHtml(customerName)}</strong>, vi har goda nyheter — <strong style="color:#fff;">${escapeHtml(freelancer.full_name)}</strong> har accepterat ditt uppdrag och är redo att sätta igång.
      </p>
      ${contactCard("Din frilansare", freelancer.full_name, freelancer.email, freelancer.phone)}
      ${(freelancer.bio && String(freelancer.bio).trim()) || cvLink ? presentationCard(freelancer.full_name, String(freelancer.bio ?? "").trim(), cvLink, cvLabel) : ""}
      ${assignmentCard(title, description)}
      <div style="background:#0f1a12;border:1px solid #1f3a26;border-radius:10px;padding:14px 18px;margin-bottom:24px;">
        <p style="margin:0;color:#a8d4b5;font-size:13px;line-height:1.6;">✓ Ni kan nu kontakta varandra direkt via e-post eller telefon för att komma överens om detaljer.</p>
      </div>
      <div style="text-align:center;">
        <a href="mailto:${escapeHtml(freelancer.email)}" style="display:inline-block;background:#fff;color:#000;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">Kontakta ${escapeHtml(freelancer.full_name.split(" ")[0])} →</a>
      </div>`
    );

    // ---- Email to freelancer ----
    const freelancerHtml = wrap(
      "✓ Du har accepterat uppdraget",
      `
      <p style="color:#a0a0a0;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Hej <strong style="color:#fff;">${escapeHtml(freelancer.full_name)}</strong>, ett bindande avtal har nu uppstått. Här är uppdragsgivarens kontaktuppgifter — ta gärna kontakt så snart som möjligt.
      </p>
      ${contactCard("Uppdragsgivarens kontaktuppgifter", customerName, customerEmail, customerPhone)}
      ${assignmentCard(title, description)}
      <div style="background:#0f1a12;border:1px solid #1f3a26;border-radius:10px;padding:14px 18px;margin-bottom:24px;">
        <p style="margin:0;color:#a8d4b5;font-size:13px;line-height:1.6;">✓ Kontakta uppdragsgivaren direkt via e-post eller telefon för att gå igenom detaljerna.</p>
      </div>
      <div style="text-align:center;">
        <a href="mailto:${escapeHtml(customerEmail)}" style="display:inline-block;background:#fff;color:#000;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">Kontakta ${escapeHtml(customerName.split(" ")[0])} →</a>
      </div>`
    );

    const [customerRes, freelancerRes] = await Promise.all([
      customerEmail ? sendMail(customerEmail, `Din frilansare är matchad – ${title}`, customerHtml) : Promise.resolve({ ok: false }),
      freelancer.email ? sendMail(freelancer.email, `Kontaktuppgifter för "${title}"`, freelancerHtml) : Promise.resolve({ ok: false }),
    ]);

    return new Response(
      JSON.stringify({
        success: true,
        customerEmailSent: customerRes.ok,
        freelancerEmailSent: freelancerRes.ok,
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in notify-assignment-accepted:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
