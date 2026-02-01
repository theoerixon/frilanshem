

# Plan: Avancerad Gradient Mesh Animation med Scen-Växlingar

## Sammanfattning
Skapar en dynamisk gradient mesh-bakgrund som cyklar genom fem olika "scener" som representerar olika frilansarkategorier. Varje scen har unika blob-formationer, rörelsemönster och subtila visuella ledtrådar som skapar en abstrakt känsla av den aktuella aktiviteten - allt i en lyxig, mörk premiumestetik.

---

## Visuellt Koncept

```text
┌─────────────────────────────────────────────────────────────────┐
│  SCEN 1: PAPARAZZI (Fotograf)                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ░░░░████░░░░░░░░████░░░░░░░░████░░░░░░░░████░░░░░░░░░░░  │  │
│  │  ░░████████░░░░████████░░░░████████░░░░████████░░░░░░░░░  │  │
│  │  ░░░░████░░░░░░░░████░░░░░░░░████░░░░░░░░████░░░░░░░░░░░  │  │
│  │        ⚡ Snabba, pulserande blixtljus (flash-effekt)       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ↓ 5 sek                            │
│  SCEN 2: MÅLARE (Hantverkare)                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │  │
│  │  ░░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │  │
│  │  ░░░░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░  │  │
│  │        🎨 Horisontella penseldrag som sveper över          │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ↓ 5 sek                            │
│  SCEN 3: FOLK SOM GÅR (Samarbete/Team)                          │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ░░░░░░▓▓▓░░░░░░░░░▓▓▓░░░░░░░░░▓▓▓░░░░░░░░░▓▓▓░░░░░░░░░░  │  │
│  │  ░░░░░░▓▓▓░░░░░░░░░▓▓▓░░░░░░░░░▓▓▓░░░░░░░░░▓▓▓░░░░░░░░░░  │  │
│  │  ░░░░→→→→→→→░░░→→→→→→→→░░░→→→→→→→→░░░→→→→→→→→░░░░░░░░░░  │  │
│  │        👥 Vertikala former som rör sig horisontellt        │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ↓ 5 sek                            │
│  SCEN 4: DRÖNARE (Flygande)                                     │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │  │
│  │  ░░░░░░░░░░░░░░░░░░████████████░░░░░░░░░░░░░░░░░░░░░░░░░  │  │
│  │  ░░░░░░░░░░░░░░░░░░░░░░░░↗↗↗░░░░░░░░░░░░░░░░░░░░░░░░░░░  │  │
│  │        🚁 Svepande rörelse uppifrån ner med kurvor         │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ↓ 5 sek                            │
│  SCEN 5: BYGGNADSARBETE                                         │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │  │
│  │  ░░░░░░░░░░░░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░  │  │
│  │  ░░░░░░░░░░░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░  │  │
│  │        🏗️ Former som bygger upp från botten               │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Scenspecifikationer

| Scen | Tema | Visuell Effekt | Blobrörelse | Färgtoner |
|------|------|----------------|-------------|-----------|
| 1 - Paparazzi | Fotografer | Snabba, korta pulseringar | Blixtar från olika håll | Ljusgrå bursts mot djup svart |
| 2 - Målare | Hantverkare | Penseldrag-liknande svep | Horisontella breda drag | Varma mörkgrå med lila undertoner |
| 3 - Folkrörelse | Samarbete | Vertikala former i rörelse | Parallell horisontell rörelse | Blågrå toner |
| 4 - Drönare | Flygfotograf | Flygande kurvor | Svepande diagonaler | Djupa lila/violetta toner |
| 5 - Byggande | Hantverkare | Uppbyggande former | Vertikalt stigande | Jordiga gråtoner |

---

## Teknisk Implementation

### Steg 1: Omstrukturera `GradientMeshBackground.tsx`

**Ny arkitektur:**

```text
GradientMeshBackground
├── State: currentScene (0-4)
├── useEffect: Scenväxling var 5:e sekund
├── AnimatePresence: Smooth övergångar mellan scener
└── SceneBlobs: Dynamiska blob-konfigurationer per scen
```

**Nya funktioner:**
- `scenes`-array med 5 olika scen-konfigurationer
- Varje scen har unika blobbar med specifika:
  - Startpositioner
  - Animationsbanor (x/y keyframes)
  - Storlekar och former
  - Opacitetsvariationer
  - Animationshastigheter
- Smooth fade-övergång mellan scener (1 sek)

---

### Steg 2: Scen-konfigurationer

**Scen 1 - Paparazzi (Blixtljus):**
| Egenskap | Värde |
|----------|-------|
| Antal blobbar | 6-8 mindre |
| Beteende | Snabba pulser (0.5s on/off) |
| Storlek | 30-50% av viewport |
| Opacitet | 0 → 0.9 → 0 (flash) |
| Position | Slumpmässig spridning |

**Scen 2 - Målare (Penseldrag):**
| Egenskap | Värde |
|----------|-------|
| Antal blobbar | 3-4 breda |
| Beteende | Horisontella svep L→R |
| Form | Elliptiska (breda) |
| Storlek | 60-90% bredd, 30% höjd |
| Rörelse | translateX: -100% → 100% |

**Scen 3 - Folkrörelse (Vertikala siluetter):**
| Egenskap | Värde |
|----------|-------|
| Antal blobbar | 4-6 höga |
| Beteende | Parallell rörelse |
| Form | Vertikalt avlånga |
| Storlek | 15-25% bredd, 70% höjd |
| Rörelse | translateX med offset timing |

**Scen 4 - Drönare (Svepande flykt):**
| Egenskap | Värde |
|----------|-------|
| Antal blobbar | 2-3 |
| Beteende | Kurvig diagonal rörelse |
| Storlek | 50-70% |
| Rörelse | Bezier-kurva uppifrån → ner → ut |
| Extra | Subtil skuggeffekt under |

**Scen 5 - Byggande (Uppbyggnad):**
| Egenskap | Värde |
|----------|-------|
| Antal blobbar | 4-5 block-liknande |
| Beteende | Staplas underifrån |
| Form | Mer rektangulära |
| Rörelse | translateY: 100% → 0 (stagger) |
| Extra | Varje blob dyker upp sekventiellt |

---

### Steg 3: Färgpalett (Premium Dark)

| Scen | Primär färg | Sekundär färg |
|------|-------------|---------------|
| Paparazzi | `rgba(90, 85, 100, 0.9)` | `rgba(120, 115, 140, 0.7)` |
| Målare | `rgba(80, 70, 95, 0.85)` | `rgba(100, 85, 115, 0.65)` |
| Folk | `rgba(70, 80, 100, 0.8)` | `rgba(85, 95, 115, 0.6)` |
| Drönare | `rgba(85, 75, 110, 0.85)` | `rgba(110, 95, 140, 0.7)` |
| Byggande | `rgba(75, 70, 85, 0.9)` | `rgba(95, 88, 105, 0.7)` |

---

### Steg 4: Synkronisering med Hero

**Valfri bonus:** Synka scen-index med Hero-komponentens `currentIndex` för att matcha:
- Scen 1 (Paparazzi) ↔ "fotograf"
- Scen 2 (Målare) ↔ "hantverkare"  
- Scen 3 (Folk) ↔ "webbutvecklare" (samarbete)
- Scen 4 (Drönare) ↔ "bröllopsfixare" (event-dokumentation)
- Scen 5 (Byggande) ↔ "grafisk designer" (skapar/bygger)

---

## Prestandaoptimering

| Aspekt | Lösning |
|--------|---------|
| GPU-acceleration | CSS transforms + `will-change: transform, opacity` |
| Batterivänlig | Pausar vid `visibilitychange` |
| Minneshantering | Återanvänd blob-komponenter, endast ändra props |
| Smooth övergångar | Framer Motion AnimatePresence med `mode="wait"` |
| Reducerad komplexitet | Max 6-8 blobbar per scen |

---

## Filer som ändras

| Fil | Åtgärd |
|-----|--------|
| `src/components/GradientMeshBackground.tsx` | **Omskriven** – Ny scen-baserad animation |

---

## Resultat
En levande, narrativ bakgrund som subtilt berättar historien om olika frilansare och deras arbete. De abstrakta formerna skapar en känsla av rörelse och kreativitet utan att distrahera - perfekt för ett premium varumärke som vill kommunicera mångfald och samarbete.

