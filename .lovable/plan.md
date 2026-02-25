
# Buggfix, Prestandaoptimering och Systemverifiering

## Sammanfattning
En genomgripande granskning och optimering av plattformen med fokus pa fyra omraden: buggfixar, smooth mobil-scrollning, palitlig videouppspelning, och sakerstellande av att Stripe-prenumerationssystemet fungerar korrekt.

---

## 1. Buggfixar

### 1.1 RequestFreelancerModal - forwardRef-varning
Konsolen visar en React-varning: "Function components cannot be given refs" fran `RequestFreelancerModal`. Komponenten skickas som child till `Dialog` utan att anvanda `forwardRef`.

**Atgard:** Wrappa `RequestFreelancerModal` med `React.forwardRef` eller se till att Dialog-innehallet hanterar refs korrekt.

### 1.2 PremiumMapDashboard - Inkonsekvent tema
Filterpanelen i dashboardens "Sok uppdrag"-flik anvander `bg-white dark:bg-card` och `text-primary` istallet for plattformens monokroma tema (`bg-[#1C1C1E]`, `text-[#F5F5F7]`). Detta orsakar visuell inkonsekvens i dark mode.

**Atgard:** Uppdatera `PremiumMapDashboard` att anvanda samma monokroma tema som resten av dashboarden.

### 1.3 SubscriptionTab - Felaktig ikon for Standard
`SubscriptionTab` anvander fortfarande `Zap`-ikonen for Standard-planen istallet for den nyligen uppdaterade `Rocket`-ikonen.

**Atgard:** Byt `Zap` till `Rocket` i `SubscriptionTab.tsx` for att matcha `SubscriptionPlanCards`.

---

## 2. Smooth Mobil-scrollning

### 2.1 Reducera paint-kostnader fran metallic-animationer
De tre gloss-sweep-animationerna (`silver-gloss`, `dark-gloss`, `gold-gloss`) kors pa alla tre korten samtidigt och anvander `left`-property som triggar layout-reflow. Pa mobil kan detta orsaka stuttering.

**Atgard:** Byt fran `left`-baserad animation till `transform: translateX()` som ar GPU-accelererad och inte triggar layout.

### 2.2 PageTransition scale-animation
`PageTransition` anvander `scale(0.98)` pa entry vilket kan orsaka layout-shifts pa mobil.

**Atgard:** Forenkla till enbart opacity-baserad transition pa mobil, behall scale pa desktop.

### 2.3 Passiva scroll-lyssnare
Sakerstall att alla scroll-event-listeners ar passiva for att undvika blockering av main thread.

---

## 3. Palitlig Videouppspelning

### 3.1 Forbattrad autoplay-strategi
Nuvarande implementation lyssnar pa `canplay`-eventet men har ingen fallback om videon aldrig nar det stadiet (t.ex. pa svaga natverk eller aldre enheter).

**Atgard:**
- Lagg till en timeout-fallback (5 sekunder) som visar poster-bilden om videon inte kan spelas
- Lagg till `loadeddata` som extra event-lyssnare utover `canplay`
- Lagg till error-handling med `video.onerror` for att graciost falla tillbaka till poster

### 3.2 Hero-video - Mobile WebM-fallback saknas
Mobilvideo pa startsidan har bara MP4-format (`heroVideoMobile`), ingen WebM-fallback. Desktop har bade WebM och MP4.

**Atgard:** Anvand befintlig `hero-video-mobile.webm` som forsta kalla fore MP4 pa mobil.

### 3.3 ForFreelancersPage video - Ingen key-prop
Till skillnad fran Hero-komponenten saknar ForFreelancersPage-videon en `key`-prop, vilket kan orsaka problem vid hot-reloads och responsivitetsbyten.

**Atgard:** Lagg till en stabil `key`-prop pa video-elementet.

---

## 4. Stripe-prenumerationssystem - Verifiering och Fixing

### 4.1 check-subscription - Trialing-hantering
Funktionen listar prenumerationer utan statusfilter (`limit: 10`) och sorterar manuellt. Detta ar korrekt och hanterar bade `active` och `trialing` statusar.

**Status: Fungerar korrekt.** Bade aktiva och provperiods-prenumerationer ger atkomst.

### 4.2 Manadsgransen per plan
Logiken ar implementerad korrekt:
- Standard: `monthlyUsage < 3`
- Pro: `monthlyUsage < 5`
- Premium: returnerar alltid `true`

Bade `check-subscription` (edge function) och `can_accept_assignment` (databas-funktion) implementerar samma logik.

**Status: Fungerar korrekt.**

### 4.3 Automatisk fornyelse
Stripe hanterar automatisk fornyelse via recurring subscriptions. Webhook-funktionen (`subscription-webhook`) lyssnar pa:
- `customer.subscription.created` / `updated` - Uppdaterar prenumerationsstatus
- `customer.subscription.deleted` - Markerar som avbruten
- `invoice.payment_failed` - Skickar notis om misslyckad betalning

**Status: Fungerar korrekt.** Prenumerationer fornyas automatiskt sa lange kunden inte sager upp.

### 4.4 Bug: increment_assignment_usage saknar prenumerationskontroll
Nar en frilansare accepterar ett uppdrag okas `monthly_assignment_usage`, men det finns ingen kontroll pa serversidan som forhindrar okning utover gransen. Kontrollen sker enbart pa klientsidan (`canAcceptAssignments`).

**Atgard:** Aven om databas-funktionen `can_accept_assignment` finns, anvands den inte direkt vid UPDATE av assignments. Lagg till en check i `handleAcceptAssignment` som dubbelkollar via databasen innan accept, som en extra sakerhetsatgard.

### 4.5 Bug: Subscription-portalen oppnas i ny flik
Bade "Hantera abonnemang" och "Uppgradera till Premium" knappar i `SubscriptionTab` anropar samma `handleManageSubscription`-funktion. "Uppgradera"-knappen borde idealt skicka anvandaren direkt till checkout for Premium istallet for den generella portalen.

**Atgard:** Lagg till separat logik for "Uppgradera till Premium" som skapar en ny checkout-session for premium-planen.

---

## Tekniska detaljer

### Filer som andras:
1. **`src/components/RequestFreelancerModal.tsx`** - forwardRef-fix
2. **`src/components/dashboard/PremiumMapDashboard.tsx`** - Tema-konsistens
3. **`src/components/dashboard/SubscriptionTab.tsx`** - Rocket-ikon + uppgraderingslogik
4. **`src/index.css`** - GPU-accelererade metallic-animationer
5. **`src/components/PageTransition.tsx`** - Enklare mobil-transition
6. **`src/components/Hero.tsx`** - Forbattrad video-fallback + WebM mobil
7. **`src/pages/ForFreelancersPage.tsx`** - Video key-prop + fallback
8. **`src/pages/Dashboard.tsx`** - Serversidekontroll vid accept

### Prioritetsordning:
1. Buggfixar (konsol-varningar, ikon-inkonsistens, tema)
2. Video-palitlighet (timeout-fallback, error-handling)
3. Scroll-prestanda (GPU-animationer, forenklade transitions)
4. Stripe-sakerhet (dubbelkontroll vid accept, uppgraderingslogik)
