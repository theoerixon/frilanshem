
# Plan: Animerad Partikel-Bakgrund för Hela Hemsidan

## Sammanfattning
Ersätter den befintliga bakgrundsbilden (hero-background.jpeg) med en dynamisk, interaktiv partikelanimation i monokrom stil (svart/vit). Bakgrunden kommer att vara fullskärm och täcka hela hemsidan med flytande partiklar som skapar en premium, tech-orienterad känsla.

---

## Visuell Koncept

```text
┌─────────────────────────────────────────────────────┐
│                                                     │
│     ○        ●                    ○                 │
│         ╲                   ╱                       │
│           ╲     ●         ╱         ○               │
│             ╲   │       ╱                           │
│     ●─────────○─│─────●───────────○                 │
│             ╱   │       ╲                           │
│           ╱     ●         ╲         ●               │
│         ╱                   ╲                       │
│     ○        ●                    ○                 │
│                                                     │
│           [ Hero-innehåll ovanpå ]                  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Funktioner:**
- Vita/gråa partiklar (prickar) av varierande storlek
- Subtila anslutningslinjer mellan närliggande partiklar
- Dynamisk rörelse – partiklar flyter i olika riktningar
- Parallaxeffekt vid scrollning (behålls från befintlig lösning)
- Mörkgrå/svart bakgrund som bas

---

## Teknisk Implementation

### 1. Skapa ny komponent: `AnimatedBackground.tsx`
**Syfte:** En återanvändbar, GPU-optimerad partikelanimation med Canvas API.

**Innehåll:**
- Canvas-element som täcker hela viewporten
- 80-120 partiklar med slumpmässiga startpositioner
- Varierande partikelstorlekar (1-4px)
- Opacitet varierar mellan 0.3 och 1.0
- Rörelsevektor för varje partikel
- Linjer ritas mellan partiklar inom 120px avstånd
- `requestAnimationFrame` för smooth 60fps animation
- `will-change: transform` för GPU-acceleration
- Responsivt: Färre partiklar på mobil (50 st) för prestanda

**Färgschema:**
- Bakgrund: `#0a0a0c` (nästan svart)
- Partiklar: `rgba(255, 255, 255, 0.7)` (vit med transparens)
- Linjer: `rgba(255, 255, 255, 0.15)` (subtila vita linjer)

### 2. Uppdatera `Hero.tsx`
**Ändringar:**
- Ta bort import av `heroBackground` (jpeg-bilden)
- Ta bort `<motion.img>` elementet med bakgrundsbilden
- Importera och rendera `<AnimatedBackground />` istället
- Behåll befintlig parallax-logik för innehållet
- Behåll den mörka overlayn (`bg-black/50`) för läsbarhet

### 3. Uppdatera `Index.tsx` (Layout)
**Ändringar:**
- Flytta `<AnimatedBackground />` till root-nivå i Index
- Använd `position: fixed` så bakgrunden täcker hela sidan
- Lägg bakgrunden under allt annat innehåll med `z-index: 0`
- Alla sektioner får genomskinlig/glasmorfism-bakgrund

### 4. Uppdatera övriga sektioner
**Berörda komponenter:**
- `HowItWorks.tsx` – Uppdatera `bg-secondary/30` till genomskinlig variant
- `FAQ.tsx` – Anpassa bakgrund för att låta partiklar synas igenom
- `Contact.tsx` – Lätt anpassning av bakgrundstransparens
- `TestimonialMarquee.tsx` – Eventuell anpassning

**Koncept:** Lätta glasmorfism-effekter (`backdrop-blur` + låg opacity) på sektioner så partiklarna syns subtilt igenom, vilket skapar djup och sammanhang.

---

## Prestandaoptimering

| Aspekt | Lösning |
|--------|---------|
| GPU-acceleration | Canvas rendering + `will-change: transform` |
| Responsivitet | Färre partiklar på mobil (50 vs 100+) |
| Memory | Återanvänder partikelobjekt, ingen ny allokering per frame |
| Batterivänlig | Pausar animation när sidan inte är synlig (`visibilitychange`) |
| LCP | Canvas initieras asynkront, blockerar inte initial render |

---

## Filer som skapas/ändras

| Fil | Åtgärd |
|-----|--------|
| `src/components/AnimatedBackground.tsx` | **Skapas** – Ny partikelanimationskomponent |
| `src/components/Hero.tsx` | Ändras – Ta bort statisk bild, integrera animerad bakgrund |
| `src/pages/Index.tsx` | Ändras – Lägg till global bakgrund |
| `src/components/HowItWorks.tsx` | Ändras – Transparent bakgrund |
| `src/components/FAQ.tsx` | Ändras – Anpassad bakgrund |
| `src/components/Contact.tsx` | Ändras – Anpassad bakgrund |
| `src/components/TestimonialMarquee.tsx` | Ändras – Anpassad bakgrund |
| `src/index.css` | Eventuellt – Lägg till utility-klasser för glasmorfism |

---

## Resultat
En sammanhängande, dynamisk och premium visuell upplevelse där hela hemsidan har en levande partikelanimation som bakgrund. Designen behåller det monokroma temat och förstärker känslan av en modern, tech-orienterad plattform.
