
# Plan: Gradient Mesh Animerad Bakgrund

## Sammanfattning
Ersätter den befintliga bakgrundsbilden (hero-background.jpeg) med en dynamisk gradient mesh-animation i monokrom stil. Bakgrunden kommer att ha mjuka, flytande gradienter som rör sig långsamt över hela hemsidan – en elegant och premium-känsla som passar ert monokroma tema.

---

## Visuell Koncept

```text
┌─────────────────────────────────────────────────────┐
│  ░░░░▓▓▓▓▓▓░░░░░░░░░░░▒▒▒▒▒▒▒▒░░░░░░░░░░░░░░░░░░░░  │
│  ░░▓▓▓▓▓▓▓▓▓▓░░░░░░░▒▒▒▒▒▒▒▒▒▒▒▒░░░░░░░░░░░░░░░░░░  │
│  ░▓▓▓▓▓▓▓▓▓▓▓▓░░░░░▒▒▒▒▒▒▒▒▒▒▒▒▒▒░░░░░░░░░░░░░░░░░  │
│  ░░▓▓▓▓▓▓▓▓▓▓░░░░░░░▒▒▒▒▒▒▒▒▒▒▒▒░░░░░░░░░░░░░░░░░░  │
│  ░░░░▓▓▓▓▓▓░░░░░░░░░░░▒▒▒▒▒▒▒▒░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░▒▒▒▒▒▒░░░░░░░░░░░░▓▓▓▓▓▓░░░░░░░░░  │
│  ░░░░░░░░░░░░░░▒▒▒▒▒▒▒▒▒▒░░░░░░░░▓▓▓▓▓▓▓▓▓▓░░░░░░░  │
│  ░░░░░░░░░░░░░▒▒▒▒▒▒▒▒▒▒▒▒░░░░░░▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░  │
│                                                     │
│           [ Hero-innehåll ovanpå ]                  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Dynamiska funktioner:**
- 3-4 mjuka gradient-blobbar som flyter organiskt
- Varierande gråtoner från djup svart till ljusgrå
- Långsam, hypnotisk rörelse (40-60 sekunder per cykel)
- Blur-effekt för att skapa mjuka övergångar mellan blobbar
- Subtil pulsering i opacitet för extra liv

---

## Teknisk Implementation

### Steg 1: Skapa `GradientMeshBackground.tsx`
**Ny fil:** `src/components/GradientMeshBackground.tsx`

En CSS-baserad gradient mesh-animation med Framer Motion:

| Egenskap | Värde |
|----------|-------|
| Antal blobbar | 4 stycken |
| Storlek | 50-80% av viewporten |
| Färger | Nyanser av grå (#1a1a1a → #4a4a4a → #2a2a2a) |
| Animationscykel | 40-60 sekunder |
| Blur | 80-120px för mjuka kanter |
| Rörelse | Oregelbunden, organisk path |

**Teknisk approach:**
- Använder CSS `radial-gradient` för varje blob
- Framer Motion för smooth animation av position och skala
- `mix-blend-mode: screen` för mjuka överlappningar
- `filter: blur()` för drömlik känsla

---

### Steg 2: Uppdatera `Hero.tsx`
**Ändringar:**
- Ta bort `import heroBackground from "@/assets/hero-background.jpeg"`
- Ta bort `<motion.img>` med bakgrundsbilden och zoom-animationen
- Behåll Hero-innehållet och parallax-effekter på texten
- Ändra section-bakgrund till transparent

---

### Steg 3: Uppdatera `Index.tsx`
**Ändringar:**
- Importera `GradientMeshBackground`
- Lägg till bakgrunden som fixed element på root-nivå
- Placera med `z-index: 0` under allt innehåll
- Allt innehåll ligger ovanpå med `position: relative`

---

### Steg 4: Uppdatera sektionsbakgrunder
Ändra bakgrunderna på sektioner så att gradient mesh syns subtilt igenom:

| Komponent | Nuvarande | Ny |
|-----------|-----------|-----|
| `HowItWorks.tsx` | `bg-secondary/30` | `bg-background/80 backdrop-blur-sm` |
| `FAQ.tsx` | `bg-secondary/30` | `bg-background/80 backdrop-blur-sm` |
| `Contact.tsx` | (ingen specifik) | `bg-background/60 backdrop-blur-sm` |
| `TestimonialMarquee.tsx` | `bg-background` | `bg-background/90` |

---

## Färgschema (Monokrom)

| Element | Färg |
|---------|------|
| Bakgrund (bas) | `#0a0a0c` (nästan svart) |
| Blob 1 | `rgba(40, 40, 40, 0.8)` (mörkgrå) |
| Blob 2 | `rgba(60, 60, 60, 0.6)` (mellangrå) |
| Blob 3 | `rgba(80, 80, 80, 0.5)` (ljusare grå) |
| Blob 4 | `rgba(30, 30, 30, 0.7)` (djup grå) |

---

## Prestandaoptimering

| Aspekt | Lösning |
|--------|---------|
| GPU-acceleration | CSS transforms + `will-change: transform` |
| Batterivänlig | Pausar animation vid `visibilitychange` |
| Smooth animation | Framer Motion keyframes med `ease: "easeInOut"` |
| Minneshantering | Inga canvas-operationer, ren CSS/SVG |

---

## Filer som skapas/ändras

| Fil | Åtgärd |
|-----|--------|
| `src/components/GradientMeshBackground.tsx` | **Skapas** – Ny gradient mesh-komponent |
| `src/components/Hero.tsx` | Ändras – Ta bort statisk bild |
| `src/pages/Index.tsx` | Ändras – Lägg till global bakgrund |
| `src/components/HowItWorks.tsx` | Ändras – Transparent bakgrund |
| `src/components/FAQ.tsx` | Ändras – Anpassad bakgrund |
| `src/components/Contact.tsx` | Ändras – Anpassad bakgrund |
| `src/components/TestimonialMarquee.tsx` | Ändras – Anpassad bakgrund |

---

## Resultat
En elegant, flytande gradient mesh-bakgrund som täcker hela hemsidan. De mjuka, organiska rörelserna skapar en premium och modern känsla som passar perfekt med det monokroma designsystemet. Effekten är subtil nog att inte distrahera från innehållet, men tillräckligt dynamisk för att ge liv åt sidan.
