

# Plan: Premium Gradient Mesh Backdrop

## Sammanfattning
Ersatter det nuvarande partikelnätverket med en elegant, canvas-baserad gradient mesh-animation. Designen fokuserar på ett strikt svart-vitt tema med subtila, organiska rorelser som skapar en sofistikerad, professionell atmosfar.

---

## Visuellt Koncept

```text
+------------------------------------------------------------------+
|                                                                  |
|    LAYER 1: Djup svart bas (#030303)                             |
|    ================================                              |
|                                                                  |
|    LAYER 2: Gradient Mesh Blobs                                  |
|    ---------------------------                                   |
|                                                                  |
|         ████████                                                 |
|       ██████████████        Stora, mjuka gradient-former         |
|     ████████████████████    som svajar langsammt                 |
|       ██████████████        med subtil opacitet                  |
|         ████████                                                 |
|                                                                  |
|                    ██████████                                    |
|                  ████████████████                                |
|                    ██████████                                    |
|                                                                  |
|    LAYER 3: Noise Overlay (valfritt)                             |
|    ---------------------------------                             |
|    Subtil textur for att bryta upp digitaliteten                 |
|                                                                  |
+------------------------------------------------------------------+
```

---

## Design-specifikation

| Element | Varde |
|---------|-------|
| Bakgrundsfarg | `#030303` (djup svart) |
| Blob-farger | Vit till transparent gradienter |
| Opacitetsomfang | 0.02 - 0.08 (mycket subtilt) |
| Antal blobs | 4-6 (desktop), 3-4 (mobil) |
| Rorelsehas | Extremt langsammt (0.0002 - 0.0005) |
| Blob-storlek | 30-50% av skarmens storlek |
| Blur-effekt | Mjuka kanter via radial gradients |

---

## Mesh Blob-struktur

Varje blob har foljande egenskaper:

| Egenskap | Beskrivning |
|----------|-------------|
| `x, y` | Nuvarande position (0-1 normaliserad) |
| `baseX, baseY` | Ursprungsposition for svajrorelse |
| `radius` | Storlek som procent av skarmen |
| `opacity` | Basopacitet (0.02-0.08) |
| `speed` | Rorelshastighet |
| `phase` | Offsetfas for sinusrorelse |
| `wobbleX, wobbleY` | Amplitud for rorelse |

---

## Rorelselogik

```text
Rorelse = Sinusvag-baserad svajning

x(t) = baseX + sin(t * speedX + phaseX) * wobbleX
y(t) = baseY + cos(t * speedY + phaseY) * wobbleY

Resultat: Langsamm, organisk rorelse som aldrig upprepas exakt
```

---

## Färgpalett (Strikt Svart & Vit)

| Element | RGB | Opacitet |
|---------|-----|----------|
| Bakgrund | `#030303` | 100% |
| Blob center | `#FFFFFF` | 6-10% |
| Blob edge | `#FFFFFF` | 0% (transparent) |
| Overlay (optional) | `#080808` | 20-30% |

---

## Prestandaoptimering

| Aspekt | Losning |
|--------|---------|
| GPU-acceleration | Canvas 2D med radial gradients |
| Batterivanlig | Pausar vid `visibilitychange` |
| Responsiv | Farre och mindre blobs pa mobil |
| Smooth animation | `requestAnimationFrame` med delta-tid |
| Lazy rendering | Skippar frames om sidan inte ar synlig |

---

## Teknisk Implementation

### Komponentstruktur

```text
GradientMeshBackdrop
├── Canvas Element (fullskarm)
├── Blob System
│   ├── initBlobs() - Skapar blob-array med varierande egenskaper
│   ├── updateBlobs() - Uppdaterar positioner med sinusvag-rorelse
│   └── drawBlobs() - Renderar mjuka radiala gradienter
├── Animation Loop (requestAnimationFrame)
├── Visibility Observer (pausar vid flikbyte)
├── Resize Handler (justerar blob-storlekar)
└── Device Pixel Ratio Handling (skarpa kanter)
```

### Rendering-process

1. Rensa canvas med djup svart
2. For varje blob:
   - Berakna ny position baserat pa tid och sinusfunktioner
   - Skapa radial gradient (vit center → transparent edge)
   - Rita gradient-cirkel pa canvas
3. (Valfritt) Applicera subtil noise-overlay

---

## Filforandringar

| Fil | Atgard |
|-----|--------|
| `src/components/AnimatedBackdrop.tsx` | **Ersatts** - Ny gradient mesh-implementation |
| `src/pages/Index.tsx` | **Ingen andring** - Anvander redan AnimatedBackdrop |
| `src/index.css` | **Ingen andring** - Kompatibel med befintlig dark mode |

---

## Jamforelse

```text
Fore (Particle Network):         Efter (Gradient Mesh):
+--------------------+          +--------------------+
|    ●    ●          |          |     ░░░░░          |
|  ●--●    \         |          |   ░░░░░░░░░        |
| /    \    ●        |          |  ░░░░░░░░░░░       |
|●      ●---/        |          |   ░░░░░░░░░        |
|                    |          |        ░░░░░░      |
| (Distinkta noder)  |          | (Mjuka gradienter) |
+--------------------+          +--------------------+
```

---

## Resultat

En premium, professionell bakgrund som kommunicerar:
- **Elegans** - Mjuka, organiska former
- **Sofistikering** - Strikt svart-vitt tema
- **Lugn** - Extremt langsamma, hypnotiska rorelser
- **Premium-kansla** - Apple-inspirerad estetik
- **Fokus pa innehall** - Subtilt nog att inte distrahera

