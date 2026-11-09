import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { getAuthUser, isInternalRequest, unauthorized, forbidden } from "../_shared/auth.ts";
import { premiumEmail } from "../_shared/premium-email.ts";
import { EmailAPIError, sendLovableEmail } from "npm:@lovable.dev/email-js@0.4.0";
import { assignmentContacts } from "../_shared/assignment-contacts.ts";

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

const wrap = (title: string, body: string) => premiumEmail(title, "", body);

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

async function sendMail(to: string, subject: string, html: string, text: string, eventId: string, party: string) {
  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) throw new Error("Email unavailable");
    await sendLovableEmail({
      from: "Frilanshem <noreply@frilanshem.se>", to,
      sender_domain: "notify.frilanshem.se", subject, html, text,
      purpose: "transactional", label: `assignment-accepted-${party}`,
      idempotency_key: `assignment-accepted-${eventId}-${party}`,
    }, { apiKey, sendUrl: Deno.env.get("LOVABLE_SEND_URL") });
    return { ok: true };
  } catch (error) {
    if (error instanceof EmailAPIError && error.code === "recipient_suppressed") return { ok: false };
    console.error("Acceptance email failed:", error instanceof Error ? error.message : "Unknown error");
    return { ok: false };
  }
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
      .select("id, title, description, company_name, contact_person, contact_email, contact_phone, assigned_freelancer_id, status, accepted_at")
      .eq("id", assignmentId)
      .single();

    if (aErr || !assignment) {
      return new Response(JSON.stringify({ error: "Assignment not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!assignment.assigned_freelancer_id || assignment.status !== "accepted") {
      return new Response(JSON.stringify({ error: "Assignment not accepted yet" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!internal) {
      if (!authUser) return unauthorized(corsHeaders);
      const { data: callerProfile } = await supabase
        .from("freelancer_profiles")
        .select("id")
        .eq("user_id", authUser.id)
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

    const contacts = assignmentContacts(assignment, freelancer);
    const customerName = contacts.customer.name || "Uppdragsgivare";
    const customerEmail = contacts.customer.email;
    const customerPhone = contacts.customer.phone;
    const title = assignment.title || "Uppdrag";
    const description = assignment.description || "";

    // ---- Email to customer ----
    const customerHtml = wrap(
      "🎉 Din frilansare är matchad!",
      `
      <p style="color:#a0a0a0;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Hej <strong style="color:#fff;">${escapeHtml(customerName)}</strong>, vi har goda nyheter — <strong style="color:#fff;">${escapeHtml(freelancer.full_name)}</strong> har accepterat ditt uppdrag och är redo att sätta igång.
      </p>
      ${contactCard("Din frilansare", contacts.freelancer.name, contacts.freelancer.email, contacts.freelancer.phone)}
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
        Hej <strong style="color:#fff;">${escapeHtml(freelancer.full_name)}</strong>, du har accepterat uppdraget. Här är uppdragsgivarens kontaktuppgifter — ta gärna kontakt så snart som möjligt.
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

    const eventId = `${assignment.id}-${assignment.assigned_freelancer_id}-${assignment.accepted_at || "accepted"}`;
    const [customerRes, freelancerRes] = await Promise.all([
      customerEmail ? sendMail(customerEmail, `Din frilansare är matchad – ${title}`, customerHtml, `Din frilansare har accepterat ${title}. ${contacts.freelancer.name}: ${contacts.freelancer.email}${contacts.freelancer.phone ? `, ${contacts.freelancer.phone}` : ""}. Kontakta varandra för att gå vidare med uppdraget.`, eventId, "customer") : Promise.resolve({ ok: false }),
      freelancer.email ? sendMail(freelancer.email, `Kontaktuppgifter för "${title}"`, freelancerHtml, `Du har accepterat ${title}. Uppdragsgivare: ${customerName}, ${customerEmail}${customerPhone ? `, ${customerPhone}` : ""}. Kontakta uppdragsgivaren för att gå vidare.`, eventId, "freelancer") : Promise.resolve({ ok: false }),
    ]);

    return new Response(
      JSON.stringify({
        success: customerRes.ok && freelancerRes.ok,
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
