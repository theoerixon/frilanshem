
# Animerad Samarbets-Backdrop

## Översikt
Skapa en ny premium-backdrop som använder den uppladdade bilden med två personer som skakar hand. Bakgrunden kommer ha en suddig stadsvy medan personerna animeras in från vardera sidan och möts i mitten i ett professionellt handslag.

## Teknisk Approach

### Fas 1: Förbereda Assets
1. Kopiera den uppladdade bilden till `src/assets/collaboration-backdrop.jpeg`
2. Bilden kommer användas som grund för den animerade scenen

### Fas 2: Ny Komponent - `CollaborationBackdrop.tsx`
Skapa en ny komponent som ersätter eller kompletterar `GradientMeshBackground`:

**Struktur:**
```text
+------------------------------------------+
|                                          |
|   [Suddig bakgrund - stadsvy]            |
|                                          |
|   <- Person 1    [Handslag]    Person 2 ->
|                                          |
|   [Subtil gradient overlay]              |
|                                          |
+------------------------------------------+
```

**Animation Flow:**
1. **Initial State (0-0.5s)**: Suddig bakgrund fades in med scale-effekt
2. **Entry Animation (0.5-2s)**: De två personerna glider in från vardera sidan (vänster och höger) med mjuk easing
3. **Meet & Focus (2-3s)**: När de möts i mitten får händerna en subtle fokuseffekt (blur minskar på centrala delen)
4. **Ambient State (3s+)**: Subtil parallax-rörelse baserat på scroll/mouse för djupkänsla

### Fas 3: CSS/Tailwind Effekter
- **Backdrop-filter**: `blur(12px)` för drömlik stadsbakgrund
- **Gradient Overlay**: Mörk gradient som förstärker kontrasterna och ger premium-känsla
- **Mix-blend-mode**: Soft light för att integrera elementen elegant

### Fas 4: Framer Motion Animationer

**Bakgrundsanimation:**
- Initial: `opacity: 0, scale: 1.1`
- Animate: `opacity: 1, scale: 1`
- Transition: `duration: 1.2, ease: [0.25, 0.1, 0.25, 1]`

**Person-animationer (Clip-path approach):**
- Använd CSS clip-path eller mask för att separera vänster och höger person
- Vänster person: `x: -20% -> 0%`, `opacity: 0 -> 1`
- Höger person: `x: 20% -> 0%`, `opacity: 0 -> 1`
- Staggered delay för naturlig rörelse

**Fokuseffekt på handslag:**
- Subtil vignette som fokuserar mot mitten
- Ken Burns-liknande subtle zoom (scale: 1 -> 1.03 över 20s)

### Fas 5: Integration
1. Uppdatera `Index.tsx` för att använda nya bakgrunden
2. Bakgrunden ska fungera responsivt på alla skärmstorlekar
3. Pausa animationer när tab inte är synlig (batterisparfunktion)

## Implementation - Tekniska Detaljer

### Filstruktur
```text
src/
├── assets/
│   └── collaboration-backdrop.jpeg  [NY]
├── components/
│   └── CollaborationBackdrop.tsx    [NY]
```

### Komponentens Anatomi
```text
<CollaborationBackdrop>
  ├── <BackgroundImage>     (Suddig stadsbakgrund)
  ├── <OverlayGradient>     (Mörk gradient för djup)
  ├── <PersonLeft>          (Animerad från vänster)
  ├── <PersonRight>         (Animerad från höger)
  └── <FocusVignette>       (Central fokuseffekt)
</CollaborationBackdrop>
```

### Performance-optimeringar
- `will-change: transform, opacity` för GPU-acceleration
- `loading="eager"` för kritisk bakgrundsbild
- Visibility API för att pausa animationer i bakgrund
- Lazy-load för nedre sektioner

### Responsiv Design
- **Desktop (1024px+)**: Full animation med parallax
- **Tablet (768-1023px)**: Simplifierad animation
- **Mobile (<768px)**: Statisk bild med overlay för bättre prestanda

## Visuell Kvalitet
- **Premium känsla**: Subtila animationer, inga snabba rörelser
- **Professionellt**: Mörk, elegant färgpalett
- **Samarbete**: Tydlig narrativ om att två parter möts
- **Hög kontrast**: Personernas silhuetter framhävs mot suddig bakgrund

## Alternativ Approach: CSS-only Split Animation
Om klippning av bilden blir komplex, kan vi använda:
- Två kopior av bilden med complementary clip-paths
- Vänster kopia visar bara vänster halva, animerar in från vänster
- Höger kopia visar bara höger halva, animerar in från höger
- När de möts bildar de hela bilden

## Tidsuppskattning
- Asset-kopiering: ~1 minut
- Komponentutveckling: ~15 minuter
- Integration & testning: ~5 minuter
