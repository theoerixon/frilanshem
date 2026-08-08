## Mål

Under fliken "Sök" ska frilansaren kunna skapa en **bevakning** (kategori och/eller plats) och få mejl så fort ett nytt uppdrag matchar. Bevakningen ska ligga snyggt bredvid/under "Filtrera uppdrag" och vara lika enkel att öppna och fylla i.

## Vad som byggs

### 1. Ny panel "Bevakning" i Sök
- Samma premium-stil som "Filtrera uppdrag": ihopfälld ruta med ikon, rubrik och pil.
- Öppnad visar den:
  - Dina aktiva bevakningar som pillerkort (t.ex. "Snickare · Skövde") med möjlighet att ta bort.
  - Knappen "Skapa bevakning" som öppnar ett litet formulär: **Kategori** (samma lista som filtret, inkl. "Alla kategorier") och **Plats** (län → kommun → stad, valfritt).
  - Genväg: "Bevaka nuvarande filter" som förifyller formuläret med det man just filtrerat på — ett klick för att skapa.
- Sparas direkt med bekräftelse ("Bevakning skapad ✓"). Max 10 bevakningar per frilansare.

### 2. Mejlen ska faktiskt komma fram
Bevakningar lagras i den befintliga tabellen för notisinställningar, som redan matchas av funktionen som körs när ett nytt uppdrag skapas. Två saker rättas där:
- Notisfunktionen skickar idag via Resend direkt. Den byggs om att lägga mejlet i projektets e-postkö (samma väg som verifieringsmejlen, via notify.frilanshem.se) så att leverans, retry och logg fungerar.
- Matchningen görs om så att en bevakning utan kategori/plats betyder "alla", och att kategorijämförelsen sker på textvärde (kategorier är numera fritext, inte de 6 gamla värdena).
- Mejlet får samma svarta premium-mall som idag, med uppdragets titel, kategori, plats, tidsram och en knapp till dashboarden, plus en länk för att stänga av bevakningen.

### 3. Profil-fliken
Den befintliga notisrutan i Profil pekas mot samma data, så bevakningar man skapar i Sök syns även där (ingen dubblerad, motstridig lista).

## Teknisk sammanfattning

- Migrering: `freelancer_notification_preferences.category` byts från enum `freelancer_category` till `text` (tabellen är tom, så ingen datakonvertering behövs). Ev. index/CHECK ses över. RLS-policys behålls oförändrade.
- Ny komponent `src/components/dashboard/WatchPanel.tsx` som används i `PremiumMapDashboard.tsx` direkt under filterpanelen; delar kategorikälla (`serviceCategories` + `get_custom_categories`) och geodata med filtret.
- `supabase/functions/notify-new-assignment/index.ts` skrivs om: hämtar matchande preferenser + frilansarens e-post, loggar i `email_send_log` och anropar `enqueue_email` på kön `transactional_emails`. Deployas efter ändring.
- DB-triggern `notify_freelancers_new_assignment` finns redan och behöver inte ändras.

## Påverkan

- Ingen befintlig funktionalitet tas bort; filtret fungerar som idag.
- Bevakningsmejl skickas endast via e-post (ingen SMS), i linje med projektets policy.
