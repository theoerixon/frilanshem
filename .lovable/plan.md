

# Plan: Abonnemangsflode i Dashboard + SMS/Mail-notifikationer + Uppdragsnotiser

Detta ar en stor implementation med tre huvuddelar. Har ar den fullstandiga planen.

---

## Del 1: Fix "Plan"-fliken -- Visa abonnemangsval direkt i dashboard

### Problem
Nar man klickar "Plan" i mobila navigeringen skickas man till `/for-frilansare`. Istallet ska abonnemangsvalet ske direkt i dashboarden.

### Losning
Uppdatera `SubscriptionTab.tsx` sa att nar man inte har ett abonnemang visas de tva plankorten (Bas/Premium) direkt i fliken, med en knapp som skapar en Stripe Checkout-session via `create-subscription` edge function. Stripe skickar tillbaka anvandaren till dashboarden efter betalning.

### Andringar:
- **`src/components/dashboard/SubscriptionTab.tsx`**: Ersatt "Valj abonnemang"-knappen (som lankar till `/for-frilansare`) med inline-plankort liknande `SubscriptionGate.tsx` / `PlanSelectionStep.tsx`. Nar man valjer en plan anropas `create-subscription` och anvandaren omdirigeras till Stripe Checkout. `success_url` pekar pa `/dashboard?subscription_success=true`.
- **`src/pages/Dashboard.tsx`**: Lasa `subscription_success` query-param och trigga `refreshSubscription()` + visa success-toast. Rensa URL:en efterat.

### Atkomstlogik (redan delvis implementerad)
- Utan abonnemang: Profil, Arkiv och Abonnemang-fliken ar atkomliga. "Sok uppdrag" och "Mina uppdrag" visas men man kan inte acceptera (redan implementerat via `canAccept`-prop). Uppdragslistan doljs/blurras for oanvandare utan abonnemang.
- Med abonnemang: Full atkomst till allt.

Uppdatera `Dashboard.tsx` sa att "Sok uppdrag"-fliken visar ett gate/overlagring nar man inte har abonnemang, som uppmanar att valja plan.

---

## Del 2: SMS och mail till kund nar frilansare accepterat uppdrag

### Nuvarande flode
Nar en frilansare accepterar ett uppdrag anropas redan `send-conversation-code` som skickar e-post till kunden med frilansarens kontaktuppgifter och en konversationskod.

### Utvidgning: Lagg till SMS
- **Ny edge function `notify-customer-sms`** eller utoka `send-conversation-code` med SMS-funktionalitet via en SMS-leverantor.
- **SMS-leverantor**: Twilio ar vanligast. Kravs att anvandaren kopplar Twilio med `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` och `TWILIO_PHONE_NUMBER` som secrets.
- **Alternativ**: Anv 46elks (svenskt alternativ) som ar enklare for svenska nummer.

### SMS vid slutfort uppdrag
- Utoka `notify-assignment-completed` edge function att aven skicka SMS till kunden med en lank for att lamna recension.
- Kravs att uppdraget har ett kundtelefonnummer (`contact_phone` i assignments-tabellen).

---

## Del 3: Notifikationer for nya uppdrag inom valt omrade

### Databasandring
- **Ny tabell `freelancer_notification_preferences`**:
  - `id` (uuid, PK)
  - `freelancer_id` (uuid, FK -> freelancer_profiles)
  - `county` (text, nullable)
  - `municipality` (text, nullable) 
  - `city` (text, nullable)
  - `category` (freelancer_category, nullable)
  - `notify_email` (boolean, default true)
  - `notify_sms` (boolean, default false)
  - `created_at`, `updated_at`
  - RLS: Frilansare kan bara lasa/uppdatera sina egna preferenser

### Frontend
- **Ny komponent `NotificationPreferences`** i dashboarden (under Profil-fliken eller som egen sektion):
  - Valja lan/kommun/ort att beva  ka
  - Valja notifieringskanal (e-post och/eller SMS)
  - Spara preferenser till databasen

### Backend
- **Ny edge function `notify-new-assignment`**: Anropas nar ett nytt uppdrag skapas. Kollar alla frilansares preferenser, matchar mot uppdragets plats, och skickar e-post/SMS.
- **Trigger/anrop**: Nar admin skapar ett uppdrag, anropa denna funktion.

---

## Teknisk sammanfattning

### Nya filer:
1. `supabase/functions/notify-customer-sms/index.ts` -- SMS till kund
2. `src/components/dashboard/NotificationPreferences.tsx` -- UI for bevakningsinstellningar
3. `supabase/functions/notify-new-assignment/index.ts` -- Notifiera frilansare om nya uppdrag

### Andrade filer:
1. `src/components/dashboard/SubscriptionTab.tsx` -- Inline plankort istallet for redirect
2. `src/pages/Dashboard.tsx` -- Hantera subscription_success, gate for sok-fliken
3. `supabase/functions/send-conversation-code/index.ts` -- Lagg till SMS-utskick
4. `supabase/functions/notify-assignment-completed/index.ts` -- Lagg till SMS-utskick

### Nya databastabeller:
1. `freelancer_notification_preferences` -- Bevakningsinstellningar

### Nya secrets som behovs:
- `TWILIO_ACCOUNT_SID` (eller motsvarande SMS-leverantor)
- `TWILIO_AUTH_TOKEN`
- `TWILIO_PHONE_NUMBER`

### Fraga till dig
Innan jag implementerar SMS-delen behover jag veta vilken SMS-leverantor du vill anvanda. De vanligaste alternativen:
- **Twilio** -- Stort internationellt, pålitligt, men kräver ett konto och API-nycklar
- **46elks** -- Svenskt alternativ, enkel API, bra for svenska nummer

Vill du att jag gar vidare med Twilio, 46elks, eller vill du skippa SMS-delen for nu och bara implementera abonnemangsflödet och e-postnotifikationer?

