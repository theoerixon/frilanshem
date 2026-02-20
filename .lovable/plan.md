

# Rekonfiguration av abonnemang -- Stripe-synkronisering

## Sammanfattning

Stripe-produkterna, priserna och ID:n matchar redan koden. Problemet ligger i att datumhanteringen i webhook-funktionen inte har samma skydd som nyligen lades till i `check-subscription`, vilket kan orsaka krascher och att prenumerationens slutdatum inte visas korrekt i dashboarden.

## Vad som ska fixas

### 1. Säker datumhantering i subscription-webhook
Webhook-funktionen (`subscription-webhook/index.ts`) gör fortfarande `new Date(subscription.current_period_start * 1000)` direkt, utan try/catch eller typkontroll. Samma fix som gjordes i `check-subscription` behover appliceras har.

### 2. Forbattrad datumtolkning i check-subscription
Stripe API:t (version `2025-08-27.basil`) kan returnera perioddata i ovantat format. Vi loggar det faktiska vardet fran Stripe for att diagnostisera och hantera alla mojliga format (Unix-timestamp som nummer, ISO-strang, eller annat).

### 3. Omdeploy av alla abonnemangsfunktioner
Efter andringarna deployas bade `check-subscription` och `subscription-webhook` for att sakerstalla konsistens.

## Tekniska detaljer

### Fil 1: `supabase/functions/subscription-webhook/index.ts`
- Rad 127-128: Byt ut `new Date(subscription.current_period_start * 1000).toISOString()` mot samma saker datumhantering med try/catch och typkontroll som i `check-subscription`
- Lagg till loggning av rav-varden fran Stripe for felsokning

### Fil 2: `supabase/functions/check-subscription/index.ts`
- Lagg till extra loggning av det faktiska vardet som `current_period_end` returnerar fran Stripe, for att identifiera varfor `subscription_end` ar `null`
- Forstarkt typkontroll for att hantera alla mojliga Stripe-format

### Ingen andring kravs for:
- `src/lib/subscriptionPlans.ts` -- produkt-ID:n och pris-ID:n matchar Stripe exakt
- `src/components/auth/PlanSelectionStep.tsx` -- korrekt konfigurerad
- `src/components/dashboard/SubscriptionTab.tsx` -- korrekt konfigurerad
- `supabase/functions/create-subscription/index.ts` -- korrekt konfigurerad

