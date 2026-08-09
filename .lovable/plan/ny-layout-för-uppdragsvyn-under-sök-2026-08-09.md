# Ny layout för uppdragsvyn under "Sök"

Målet: när frilansaren öppnar ett uppdrag ska allt gå att förstå på några sekunder — tydlig struktur, lugn hierarki och Frilanshems monokroma premiumtema (bakgrund #0F0F10, kort #1C1C1E, text #F5F5F7, dämpad #A1A1A6).

## Problem idag
- Färgglada accenter (grön/blå/emerald-rutor och blå/grön avsändarikon) bryter mot det monokroma temat och drar blicken till fel saker.
- Informationen ligger i tre olika format (chip, färgkort, lista) utan tydlig ordning.
- Beskrivningen — det viktigaste — hamnar under nyckeltalen och drunknar.

## Ny struktur (uppifrån och ner)
```text
┌───────────────────────────────┐
│ Kategori-chip                 │
│ Uppdragets titel (stor)       │
│ ● Avsändare · Företag/Privat  │
├───────────────────────────────┤
│ ERSÄTTNING      TIDSRAM       │  två lugna kort i grått
├───────────────────────────────┤
│ Om uppdraget                  │  beskrivning, luftig radhöjd
├───────────────────────────────┤
│ Detaljer                      │  Plats / Kategori / Deadline /
│  rad · rad · rad              │  Publicerad — etikett vänster,
│                               │  värde höger
├───────────────────────────────┤
│ ℹ Kontaktuppgifter delas      │
│   efter godkännande           │
└───────────────────────────────┘
│ [ Godkänn uppdraget ]  (grön) │  fast fot
│ liten villkorstext            │
```

Konkreta ändringar:
- **Monokrom bas**: ersätt emerald/sky/blå ytor med `#1C1C1E`-kort och `#2A2A2E`-kanter. Avsändarikonen (gubbe/företag) blir neutral grå i stället för grön/blå — typen framgår av texten under namnet.
- **Ersättning och tidsram** behålls som två jämnstora kort högst upp, men i grått med små versala etiketter och stort värde — de blir en lugn "faktarad", inte färgblock.
- **Beskrivningen flyttas upp** direkt efter faktaraden med rubriken "Om uppdraget" och större radavstånd för läsbarhet.
- **Detaljlistan** får en egen rubrik "Detaljer", tunna avdelare och konsekvent etikett/värde-justering så raderna blir lätta att skanna.
- **Sektionsrubriker** blir enhetliga (små versaler, dämpad grå) i stället för dagens blandning.
- **Foten** ligger kvar fast nederst med tydlig kant uppåt så knappen alltid syns; knappen förblir grön (godkännande-signal) enligt tidigare beslut, med spärrtext i rött om abonnemang eller pågående uppdrag saknas.
- Luftigare marginaler och rundade hörn i linje med resten av dashboarden; fungerar lika bra på mobil (fullhöjd-scroll) som desktop.

## Teknisk omfattning
Endast presentation — inga ändringar i data, RLS eller acceptanslogik.
- `src/components/dashboard/AssignmentDetailModal.tsx`: omstrukturerad JSX, nya sektionsrubriker, monokroma klasser, oförändrade props och `handleAccept`.
