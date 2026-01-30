
# Plan: Premium Progress Bar och Scroll-Reveal för "Så Fungerar Frilanshem"

## Översikt
Omdesignar "Så fungerar Frilanshem" sektionen med en vertikal tidslinje-layout som har en animerad progress bar som fyller sig när användaren scrollar. Texten avslöjas successivt med eleganta blur-to-focus animationer för en premium och lyxig känsla.

---

## Visuellt Koncept

```text
┌────────────────────────────────────────────────────────────────┐
│                    Så fungerar Frilanshem                      │
│                   Från ansökan till leverans                   │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  [==============================                     ]  │   │
│  │              Progress Bar (scroll-baserad)              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                │
│       ●─────────────────── 1. ANSÖKAN ──────────────────       │
│       │                                                        │
│       │    ┌────────────────────────────────────────┐          │
│       │    │  [Reveal animation: blur → focus]      │          │
│       │    │  Beskriv ditt projekt via ett enkelt   │          │
│       │    │  formulär – vad behöver du...          │          │
│       │    └────────────────────────────────────────┘          │
│       │                                                        │
│       ●─────────────────── 2. MATCHNING ────────────────       │
│       │                                                        │
│       │    [Text avslöjas när du scrollar hit...]             │
│       │                                                        │
│       ●─────────────────── 3. UTFÖRANDE ────────────────       │
│       │                                                        │
│       ...                                                      │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Nya Funktioner

### 1. Scroll-Driven Progress Bar
- Horisontell progress bar högst upp i sektionen
- Fyller sig från 0% till 100% baserat på scroll-position inom sektionen
- Subtil glow-effekt när den fylls
- Visar visuellt hur långt användaren kommit i processen

### 2. Scroll-Reveal Text Animation
- Varje steg-beskrivning börjar suddig och transparent
- När användaren scrollar till steget:
  - Text "avslöjas" med blur-to-focus effekt
  - Opacity går från 0.3 till 1
  - Subtil scale animation (0.98 → 1.0)
- Skapar en känsla av att "upptäcka" varje steg

### 3. Vertikal Tidslinje
- Ersätter det nuvarande rutnätet med en vertikal layout
- Animerad linje som "ritas" nedåt när man scrollar
- Steg-nummer i cirklar som aktiveras successivt
- Vänster: tidslinje, Höger: innehåll (alternerar på desktop)

### 4. Staggered Detail Reveal
- Detalj-punkterna avslöjas en i taget
- Varje punkt har 100ms fördröjning efter föregående
- Check-ikoner animeras in med en "pop" effekt

---

## Teknisk Implementation

### Ny Hook: `useScrollProgress`
Skapar en custom hook för att beräkna scroll-progress inom en sektion.

```text
Input: containerRef (React ref till sektionen)
Output: progress (0-1), activeStep (0-3)

Logik:
- Använder IntersectionObserver + scroll events
- Beräknar relativ position inom containern
- Returnerar vilken del av processen som är "aktiv"
```

### Uppdaterad HowItWorks.tsx

**Strukturella ändringar:**
- Byter från 4-kolumns grid till vertikal layout
- Lägger till progress bar komponent högst upp
- Implementerar scroll-baserad state för aktiv steg

**Animation-ändringar:**
- Använder `useScroll` och `useTransform` från framer-motion
- Varje steg får `whileInView` med blur-reveal variant
- Progress bar animeras med `motion.div` och `scaleX`

### CSS/Animation Tillägg

Nya keyframes för premium reveal-effekt:
- `text-reveal`: blur(8px) → blur(0px), opacity 0.3 → 1
- `line-draw`: scaleY 0 → 1 (för vertikal tidslinje)
- `glow-pulse`: subtil pulsande glow på progress bar

---

## Filer som Ändras

| Fil | Ändringar |
|-----|-----------|
| `src/components/HowItWorks.tsx` | Omstruktureras helt med ny layout och animationer |
| `src/hooks/useScrollProgress.ts` | **Skapas** - Custom hook för scroll-progress |
| `src/index.css` | Lägg till nya keyframes för reveal-animationer |

---

## Prestanda

- Använder `will-change: transform` för GPU-acceleration
- Scroll-event throttlas till 60fps med `requestAnimationFrame`
- Lazy-initiering av animationer med `whileInView`
- Inga tunga bibliotek - endast framer-motion som redan finns

---

## Resultat

En premium, Apple-inspirerad upplevelse där användaren "upptäcker" varje steg i processen genom att scrolla. Progress bar visar tydligt framsteg, och text-reveal skapar en känsla av exklusivitet och kvalitet som matchar det övriga designspråket på hemsidan.
