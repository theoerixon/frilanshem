## Mål
Visa tydligt att Frilanshem drivs som enskild firma av Theo Åke Erik Kjellström och att han är ansvarig för GDPR/policyer. Samtidigt rätta motstridig juridisk text så hemsidan följer det vi faktiskt gör.

## 1. Om oss-sidan (`src/pages/AboutUs.tsx`)
Lägg till ett nytt avsnitt "Företagsinformation" (efter "Vår vision", före CTA) med:
- Företagsnamn: Frilanshem
- Företagsform: Enskild firma
- Ansvarig: Theo Åke Erik Kjellström
- Adress: Vilkmansgatan 40, 549 66 Skövde, Sverige
- Kontakt: support@frilanshem.se
- Notering: "Theo Åke Erik Kjellström är ansvarig för GDPR, integritetspolicy, användarvillkor och cookiepolicy."

(Personnummer/org.nr publiceras inte enligt önskemål — lämnas ut på begäran via e-post för dem som har rättsligt behov.)

Stil: samma kortlayout som befintliga `bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl` block, vänsterställd definition list.

## 2. Allmänna villkor (`src/pages/Terms.tsx`)
- **§1 Om tjänsten**: Lägg till att tjänsten drivs av "Frilanshem, enskild firma, innehavare Theo Åke Erik Kjellström, Vilkmansgatan 40, 549 66 Skövde".
- **§5 Avgifter** – skriv om helt:
  - Ta bort "10 % förmedlingsavgift".
  - Skriv: Frilanshem är gratis för uppdragsgivare. Frilansare betalar prenumeration (Standard, Pro eller Premium) för åtkomst till uppdrag. Aktuella priser visas på hemsidan.
  - Priser anges inkl. moms där det är tillämpligt (25 %); momsspecifikation framgår av faktura/kvitto.
  - Frilanshem är momsregistrerat.
- **§6 Betalning** – skriv om:
  - Ta bort hela Frilans Finans-stycket.
  - Skriv: Prenumerationsbetalning hanteras via Stripe. Frilansare är egna företagare/innehar F-skatt och ansvarar själva för fakturering, skatt och sociala avgifter gentemot uppdragsgivare. Frilanshem hanterar inte klientmedel mellan parter.
- **§14 Kontakt**: lägg till postadress under e-posten.
- Uppdatera "Senast uppdaterad" till dagens datum (2026-05-31).

## 3. Integritetspolicy (`src/pages/PrivacyPolicy.tsx`)
- **§2 Personuppgiftsansvarig**: ersätt med:
  > Personuppgiftsansvarig är Frilanshem, enskild firma, innehavare Theo Åke Erik Kjellström, Vilkmansgatan 40, 549 66 Skövde. Kontakt: support@frilanshem.se. Theo Åke Erik Kjellström är ansvarig för efterlevnad av GDPR, integritetspolicy, användarvillkor och cookiepolicy.
- Uppdatera datum.

## 4. GDPR-sidan (`src/pages/GDPR.tsx`)
- **§2 Personuppgiftsansvarig**: samma utökade text som ovan (namn + företagsform + adress + ansvarsperson).
- Uppdatera datum.

## 5. Cookiepolicy (`src/pages/CookiePolicy.tsx`)
- Lägg till företagsinfo i §8 Kontakt (namn + adress).
- Uppdatera datum.

## Vad som inte ändras
- Befintlig RLS/backend, prenumerationsmodell, e-postflöden — ingen kodlogik rörs.
- Personnummer publiceras inte någonstans.
- support@frilanshem.se förblir enda publika kontaktkanal (per minne).

## Verifiering
Efter ändringarna: läs igenom de fem sidorna i preview för att säkerställa att inga gamla referenser till "10 %", "Frilans Finans" eller anonym "Frilanshem" som personuppgiftsansvarig finns kvar.
