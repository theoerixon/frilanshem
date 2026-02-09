

# Lagg till "Gratis"-indikator med pil vid CTA-knappen

## Vad som gors

En liten text med en pil laggs till under eller bredvid "Ansok om frilansare"-knappen i Hero-sektionen, som forstarker att det ar gratis att ansoka. Exempelvis: "Helt gratis – inga dolda kostnader" med en liten pil som pekar mot knappen.

## Andringar

### `src/components/Hero.tsx`
- Lagg till en animerad text under CTA-knappen med en uppat-pekande pil och texten "Helt gratis att ansoka"
- Anvand samma `motion`-animering som knappen, med en kort fordrojning sa texten glider in efter knappen
- Stilmassigt: liten text i `text-white/60` med en Lucide-ikon (t.ex. `ArrowUp` eller en kurvad pil) for att visuellt koppla texten till knappen

### Tekniska detaljer

**Fil som andras:**
- `src/components/Hero.tsx` -- lagg till ett `motion.p`-element under knappen med en pil-ikon och "Helt gratis"-text

**Beroenden:**
- `lucide-react` (redan installerad) for pil-ikonen

**Designriktlinjer:**
- Texten hamnar direkt under CTA-knappen
- Daempad farg (`text-white/50` eller `text-white/60`) sa den inte konkurrerar med knappen men syns tydligt
- Liten textstorlek (`text-xs` eller `text-sm`)
- Animeras in med en liten fordrojning efter knappen
