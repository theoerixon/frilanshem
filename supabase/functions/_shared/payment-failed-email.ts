import { premiumEmail } from "./premium-email.ts";

export function paymentRecoveryUrl(hostedInvoiceUrl: string | null | undefined): string {
  if (hostedInvoiceUrl) {
    try {
      const url = new URL(hostedInvoiceUrl);
      if (url.protocol === "https:" && url.hostname === "invoice.stripe.com" && !url.username && !url.password) return url.href;
      if (url.protocol === "https:" && url.hostname === "pay.stripe.com" && url.pathname.startsWith("/invoice/") && !url.username && !url.password) return url.href;
    } catch { /* Use the account page when no valid hosted invoice is available. */ }
  }
  return "https://frilanshem.se/dashboard?tab=subscription";
}

export function paymentFailedEmail(hostedInvoiceUrl: string | null | undefined): string {
  const url = paymentRecoveryUrl(hostedInvoiceUrl).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const hasInvoice = !url.startsWith("https://frilanshem.se/");
  return premiumEmail(
    "Din betalning gick inte igenom",
    "Vi kunde inte genomföra betalningen för ditt Frilanshem-abonnemang.",
    `<p style="margin:0 0 24px;color:#ffffff;font-size:15px;line-height:1.7;">Det kan bero på att det saknas täckning eller att betalningsuppgifterna behöver uppdateras. Kontrollera att det finns pengar på kontot och att uppgifterna stämmer.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:0 0 24px;">
      <a href="${url}" style="display:block;background:#000000;color:#ffffff;border:1.5px solid #ffffff;padding:16px 20px;border-radius:8px;text-decoration:none;font-size:15px;font-weight:700;text-align:center;">${hasInvoice ? "Granska uppgifter och betala" : "Se över mitt abonnemang"}</a>
    </td></tr></table>
    <p style="margin:0 0 20px;color:#ffffff;font-size:14px;line-height:1.7;">${hasInvoice ? "På den säkra betalningssidan kan du kontrollera eller byta betalsätt och försöka betala den obetalda fakturan igen. Ingen betalning görs bara genom att öppna länken." : "Logga in för att granska ditt abonnemang och dina betalningsuppgifter. Kontakta oss om du behöver hjälp att slutföra betalningen."}</p>
    <p style="margin:0;color:#ffffff;font-size:13px;line-height:1.7;">Har du redan betalat? Du behöver inte göra något mer. Behöver du hjälp? <a href="mailto:support@frilanshem.se" style="color:#ffffff;text-decoration:underline;">support@frilanshem.se</a></p>`,
  );
}