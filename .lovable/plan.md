

# Plan: Premium Bildbackdrop med Samarbetskänsla

## Sammanfattning
Ersätter den nuvarande video-backdropen med den uppladdade handskakning-bilden. Implementerar en sofistikerad mörk gradient-overlay som döljer ansiktena men bevarar samarbetskänslan, med fokus på själva handskakningen i centrum.

---

## Visuellt Koncept

```text
+------------------------------------------------------------------+
|                                                                  |
|    LAYER 1: Bakgrundsbild                                        |
|    =======================                                       |
|    - Fullskärm, object-cover                                     |
|    - Subtil zoom-animation vid laddning                          |
|    - Handskakningen centrerad                                    |
|                                                                  |
|    LAYER 2: Strategisk Gradient Overlay                          |
|    ====================================                          |
|                                                                  |
|    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  |
|    ▓▓▓▓   Mörk topp (döljer ansikten)    ▓▓▓▓                    |
|    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  |
|    ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░                  |
|    ░░░░   Ljusare mitt (handskakning)    ░░░░                    |
|    ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░                  |
|    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  |
|    ▓▓▓▓   Mörk botten + kanter           ▓▓▓▓                    |
|                                                                  |
|    LAYER 3: Vinjett & Premium-finish                             |
|    ==================================                            |
|    Kraftig vinjett vid kanter                                    |
|                                                                  |
+------------------------------------------------------------------+
```

---

## Design-specifikation

| Element | Värde |
|---------|-------|
| Bild-positionering | `object-position: center 35%` (fokus på händerna) |
| Topp-gradient | 90% opacitet (döljer ansikten helt) |
| Mitt-gradient | 40-50% opacitet (synlig handskakning) |
| Botten-gradient | 80% opacitet (fade till mörkt) |
| Vinjett-styrka | Stark mörkläggning vid kanter |

---

## Premium-effekter

| Effekt | Beskrivning |
|--------|-------------|
| **Strategisk gradient** | Döljer ansikten men framhäver handskakningen |
| **Subtil zoom** | `scale(1.02)` animation vid laddning |
| **Djup-lager** | Flera gradient-lager för sofistikerat djup |
| **Vinjett** | Ramar in bilden och drar fokus mot mitten |
| **Fade-in** | Smooth transition när bilden laddat |

---

## Teknisk Implementation

### Komponentstruktur

```text
AnimatedBackdrop (omskriven)
├── Image Element
│   ├── object-fit: cover
│   ├── object-position: center 35%
│   └── Subtle scale animation
├── Top Gradient (döljer ansikten)
│   └── linear-gradient: svart 0-40%
├── Radial Spotlight Gradient
│   └── Ljusare på handskakningen
├── Bottom Gradient
│   └── Fade till svart nedtill
├── Vinjett
│   └── box-shadow: inset
└── Loading State
    └── Fade-in transition
```

---

## Gradient-strategi för att dölja ansikten

```text
Vertikal gradientfördelning:

0%   ████████████████████████  Helt mörkt (95% opacity)
20%  ████████████████████████  Fortfarande mörkt (85%)
35%  ████████████████          Börjar ljusna (60%) - Ansiktenas nederkant
50%  ████████                  Ljusast (40%) - HANDSKAKNINGEN
65%  ████████████████          Mörknar igen (60%)
80%  ████████████████████████  Mörkt (80%)
100% ████████████████████████  Helt mörkt (95%)
```

---

## Förändring från video till bild

| Före (Video) | Efter (Bild) |
|--------------|--------------|
| Video-element | Img-element |
| playbackRate-hantering | Ingen (statisk) |
| canplaythrough-event | onLoad-event |
| visibility-hantering | Inte nödvändigt |
| Större filstorlek | Lättare laddning |

---

## Filändringar

| Fil | Åtgärd |
|-----|--------|
| `src/assets/partnership-backdrop.jpeg` | **Ny** - Kopierad bild |
| `src/components/AnimatedBackdrop.tsx` | **Ersätts** - Bild + gradients |

---

## Resultat

En premium, professionell bildbackdrop som kommunicerar:
- **Samarbete** - Handskakningen är tydligt synlig och fokuserad
- **Professionalitet** - Mörka gradienter ger exklusiv känsla
- **Anonymitet** - Ansiktena är diskret dolda
- **Elegans** - Subtila animationer och mjuka övergångar
- **Prestanda** - Lättare än video, snabbare laddning

