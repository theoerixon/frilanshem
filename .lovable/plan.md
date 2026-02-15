

# Forenkla "Ansok gratis"-formularet

## Problem idag
Formularet har **12 steg** pa mobilen -- ett falt per steg. Det ar for manga klick for kunden. Dessutom kan vissa falt tas bort eller kombineras for att gora processen snabbare.

## Forandringar

### 1. Minska antalet steg fran 12 till 6

Nuvarande 12 steg kombineras till 6 steg:

| Steg | Innehall | Andring |
|------|----------|---------|
| 1 | Namn + E-post + Telefon | Tre kontaktfalt pa en sida |
| 2 | Kategori + Uppdragstitel | Kombinerat -- vad behover du? |
| 3 | Beskrivning | Eget steg (storrt textfalt) |
| 4 | Budget + Tidsram | **Klickbara kort** istallet for dropdowns |
| 5 | Lan (bara lan, kommun/stad valfritt) | Forenklat |
| 6 | Sammanfattning | Granska och skicka |

### 2. Ta bort falt fran forsta formularet

- **Personnummer** -- tas bort fran formularet. Det kan samlas in senare i processen nar det verkligen behovs, inte nar kunden bara vill gora en forfragan.
- **Foretagsnamn** -- tas bort fran forsta formularet (valfritt falt som saktar ner).
- Validerings-schemat (zod) uppdateras sa dessa falt ar helt valfria/borttagna.

### 3. Budget och tidsram som klickbara kort

Istallet for dropdown-menyer far kunden **tappbara kort** med tydliga alternativ. Varje kort visar beloppet/tidsramen och markeras med en check nar det ar valt. Detta ar snabbare och tydligare an att oppna en dropdown.

### 4. Plats -- bara lan

Forenklas till enbart ett val av lan. Kommun och stad gors helt valfria och dolda bakom en "Lagg till mer detaljer"-lank for de som vill specificera.

### 5. Desktop-formularet

Desktop-versionen uppdateras ocksa for att matcha -- personnummer och foretag tas bort, layout behalls som en langre form.

---

## Tekniska detaljer

### Fil som andras
- `src/components/RequestFreelancerModal.tsx`

### Specifika andringar

**Zod-schema**: Ta bort `personnummer` (obligatoriskt) och `company` fran schemat. Behall `county` som obligatoriskt, `municipality` och `city` som valfria.

**mobileSteps-array**: Reduceras fran 12 till 6 poster med flera falt per steg.

**renderMobileField**: Uppdateras for att rendera flera falt per steg. Budget/tidsram far en ny "tappable card"-komponent (inline) med styling som matchar det svart-vita premium-temat.

**renderSummary**: Uppdateras for att exkludera personnummer och foretagsnamn.

**Desktop-formularet**: Tar bort personnummer- och foretags-falten, behalller den befintliga layouten i ovrigt.

**Databasinladdning**: `personnummer` och `company` skickas som `null` vid insert (kolumnerna behaljs i databasen for framtida anvandning).

