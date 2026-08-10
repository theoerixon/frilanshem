Plan: Kontakta oss-funktion för frilansaren

Mål
Lägg till en premium, lättillgänglig "Kontakta oss"-funktion för inloggade frilansare så att de kan skicka supportärenden direkt till support@frilanshem.se från dashboarden.

Var knappen placeras
I dashboard-headern, mellan Frilanshem-loggan och "Logga ut"-knappen, enligt den markerade platsen i skärmbilden. På mobil visas en kompakt ikon+text-knapp, på desktop en full textknapp med ikon.

Komponenter som skapas
- src/components/dashboard/SupportContactForm.tsx
  - En modal/Dialog med Frilanshems monokroma premium-yta (premium-card).
  - Formulär med förifyllda fält: namn och e-post från inloggad profil.
  - Ämnesväljare med samma supportkategorier som på startsidans kontaktformulär.
  - Meddelanderuta.
  - Skicka-knapp i vit pill-stil med shimmer/hover-effekt.
  - Validering med zod + react-hook-form.
  - Tydliga laddnings- och bekräftelsetillstånd.

Integration
- src/pages/Dashboard.tsx
  - Importera SupportContactForm.
  - Lägg till "Kontakta oss"-knapp i sticky headern.
  - Hantera öppen/stängd-state för modalen.

Bakände
- Återanvänd den befintliga Edge Functionen supabase/functions/contact-form/index.ts.
- Den sparar ärendet i contact_submissions och skickar:
  - ett admin-mail till support@frilanshem.se
  - en bekräftelse till frilansarens e-post
- Ingen ny edge function eller migration behövs. Eventuellt skickar vi med auth.user.id i meddelandet för supportkontext utan att ändra databasschemat.

Design och UX
- Monokrom premium-look: bakgrund #0F0F10, yta med gradient från white/[0.055] till white/[0.015], hårfin kant white/[0.09], mjuk skugga.
- Rundade hörn (22px), generöst med inre luft, tydlig typografi.
- Formulärfält med mörka underlag, neutrala fokusringar och svenska felmeddelanden.
- Modalen anpassas för mobil: maxbredd, sidomarginaler, fullt fokusbar innehåll.
- Stäng-knapp (X) uppe till höger.

Validering och säkerhet
- Klient- och server-side validering (zod) på namn, e-post, ämne och meddelande.
- Längdbegränsningar och e-postformat-kontroll.
- Rate limiting finns redan i contact-form (5 per IP/timme).
- Inga känsliga uppgifter loggas i frontend.

Test och verifiering
- Klicka på "Kontakta oss" i dashboard-headern.
- Fyll i formuläret och skicka.
- Verifiera att toast visas med bekräftelse.
- Verifiera att admin-mail anländer till support@frilanshem.se och att frilansaren får bekräftelsemail.
- Kontrollera att modalen stängs och formuläret återställs.
- Kontrollera mobil- och desktop-vy.
