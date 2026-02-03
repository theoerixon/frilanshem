

# Plan: Premium Video Backdrop med Slow Motion & Gradient Mesh

## Sammanfattning
Ersätter den nuvarande canvas-baserade handskakning-animationen med en fullskärms-video som spelas i slow motion, med ett elegant mörkt gradient mesh-overlay för premium-känsla.

---

## Visuellt Koncept

```text
+------------------------------------------------------------------+
|                                                                  |
|    LAYER 1: Videobakgrund                                        |
|    =======================                                       |
|    - Fullskärm, cover-fit                                        |
|    - Slow motion (0.3-0.5x hastighet)                            |
|    - Loopad uppspelning                                          |
|    - Autoplay, muted                                             |
|                                                                  |
|    LAYER 2: Mörk Gradient Mesh Overlay                           |
|    ====================================                          |
|                                                                  |
|    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  |
|    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  |
|    ▓▓▓▓        Radiala gradienter         ▓▓▓▓                   |
|    ▓▓▓▓        som skapar djup            ▓▓▓▓                   |
|    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  |
|    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  |
|                                                                  |
|    LAYER 3: Kantvinjettering                                     |
|    ==========================                                    |
|    Mörkare kanter för fokus på mitten                            |
|                                                                  |
+------------------------------------------------------------------+
```

---

## Design-specifikation

| Element | Värde |
|---------|-------|
| Video-hastighet | `0.35` (slow motion) |
| Overlay-bakgrund | Svart till transparent gradient |
| Overlay-opacitet | 70-85% (anpassningsbar) |
| Vinjett-styrka | Subtil mörkläggning vid kanter |
| Blend mode | `multiply` eller `overlay` |

---

## Premium-effekter

| Effekt | Beskrivning |
|--------|-------------|
| **Slow Motion** | `playbackRate = 0.35` för drömlikt tempo |
| **Gradient Mesh** | Flera lager av radiala gradienter |
| **Vinjett** | Mörkare kanter som ramar in innehållet |
| **Subtil animation** | Långsam pulsering av overlay-opacitet |
| **Grain/Noise** | Valfri filmisk textur |

---

## Teknisk Implementation

### Komponentstruktur

```text
AnimatedBackdrop (omskriven)
├── Video Element
│   ├── autoPlay, muted, loop, playsInline
│   ├── playbackRate = 0.35 (slow motion)
│   └── object-fit: cover (fullskärm)
├── Gradient Overlay Container
│   ├── Primär mörk gradient (70% opacitet)
│   ├── Radiala gradient-blobs för mesh-effekt
│   └── Vinjett-gradient (kanter)
├── CSS Animation
│   └── Subtil opacity-pulsering
└── Performance Handling
    ├── Visibility Observer (pausar video)
    └── Preload för snabb start
```

### Video-hantering

```text
1. Kopiera användarens video till public/videos/
2. Referera via absolut sökväg i video-element
3. Sätt playbackRate efter canplaythrough-event
4. Implementera fallback för äldre enheter
```

---

## Overlay-struktur (CSS)

```text
Lager från botten till toppen:

1. VIDEO (z-index: 0)
   └── Fullskärm, slow motion

2. GRADIENT OVERLAY (z-index: 1)
   └── background: radial-gradient(ellipse at center, 
         transparent 0%, 
         rgba(0,0,0,0.4) 50%, 
         rgba(0,0,0,0.85) 100%)

3. MESH BLOBS (z-index: 2)
   └── Subtila rörliga gradient-cirklar
       med mix-blend-mode: overlay

4. VINJETT (z-index: 3)
   └── box-shadow: inset 0 0 200px rgba(0,0,0,0.8)

5. GRAIN (valfritt, z-index: 4)
   └── Filmisk textur via CSS filter
```

---

## Prestandaoptimering

| Aspekt | Lösning |
|--------|---------|
| Video-laddning | `preload="auto"` + loading state |
| Batterisnål | Pausar vid `visibilitychange` |
| Mobil-vänlig | `playsInline` för iOS-stöd |
| GPU-acceleration | `will-change: transform` |
| Fallback | Statisk bakgrund tills video laddat |

---

## Filändringar

| Fil | Åtgärd |
|-----|--------|
| `public/videos/backdrop.mp4` | **Ny** - Kopierad video från upload |
| `src/components/AnimatedBackdrop.tsx` | **Ersätts** - Video + gradient mesh implementation |

---

## Jämförelse

```text
Före (Canvas Handshake):     Efter (Video + Mesh):
+--------------------+       +--------------------+
|                    |       |  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ |
|    ✋🤝🤚          |       |  ▓ [VIDEO]       ▓ |
|                    |  -->  |  ▓  Slow Motion  ▓ |
| (Canvas-renderad)  |       |  ▓  + Dark Mesh  ▓ |
|                    |       |  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ |
+--------------------+       +--------------------+
```

---

## Resultat

En premium, professionell video-bakgrund som kommunicerar:
- **Elegans** - Slow motion ger ett sofistikerat intryck
- **Djup** - Gradient mesh skapar visuella lager
- **Fokus** - Vinjett drar ögat mot innehållet
- **Premium-känsla** - Filmisk kvalitet och finish
- **Varumärkesidentitet** - Video förstärker budskapet

