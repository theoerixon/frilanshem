

# Uppdatera avsändaradress i alla Edge Functions

## Bakgrund
Nio edge functions skickar e-post med felaktiga avsändaradresser (`onboarding@resend.dev` eller `noreply@frilanshem.lovable.app`). Dessa ska alla uppdateras till `Frilanshem <noreply@frilanshem.se>` for att matcha er verifierade domän.

## Vad som behöver göras

Uppdatera `from`-fältet i följande 9 edge functions:

| # | Funktion | Nuvarande adress | Ny adress |
|---|----------|-----------------|-----------|
| 1 | `notify-assignment-completed` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 2 | `notify-freelancer-approved` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 3 | `notify-new-assignment` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 4 | `notify-admin-new-signup` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 5 | `notify-customer-confirmation` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 6 | `notify-admin-new-request` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 7 | `notify-freelancer-decision` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 8 | `send-conversation-code` | `onboarding@resend.dev` | `noreply@frilanshem.se` |
| 9 | `notify-negotiation` | `noreply@frilanshem.lovable.app` | `noreply@frilanshem.se` |

## Viktigt: DNS-verifiering i Resend

For att mailen ska levereras korrekt måste domänen `frilanshem.se` vara verifierad i Resend med rätt DNS-poster (SPF, DKIM, DMARC). Kontrollera detta i Resend-dashboarden under https://resend.com/domains.

## Tekniska detaljer

Ändringen är enkel -- i varje funktion byts strängen i `from`-fältet. Ingen logik eller struktur ändras. Alla 9 funktioner deployas automatiskt efter uppdateringen.

