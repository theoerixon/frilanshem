

# Fix: Kategoriväljaren och scroll i "Ansök gratis"-formuläret

## Problemet

Kategorierna i "Vad behöver du hjälp med?" klipps av och scroll fungerar inte. Grundorsaken ar tva lager av `AnimatePresence mode="popLayout"`:

1. **I RequestFreelancerModal** (rad 566): Varje steg animeras med `popLayout`, vilket gor att innehallet far `position: absolute` under transition. Scrollcontainern vet inte hur hogt innehallet ar.
2. **I ServiceCategoryPicker** (rad 194-195): Ytterligare en `AnimatePresence mode="popLayout"` med `overflow-hidden` pa foraldradiven -- detta klipper bort allt som sticker ut fran den (felaktigt) beraknade hojden.

---

## Losning

### 1. ServiceCategoryPicker -- ta bort overflow-hidden och byt animationsmode

**Fil:** `src/components/ServiceCategoryPicker.tsx`

- Byt `overflow-hidden` pa wrapper-diven (rad 194) till `overflow-visible` eller ta bort den helt
- Byt `AnimatePresence mode="popLayout"` till `mode="wait"` -- detta anvander inte absolute positioning och laster innehallet styra hojden korrekt
- Justera animationen till opacity-baserad (fade) istallet for x-slide sa att det inte kraver overflow-hidden

### 2. RequestFreelancerModal -- byt till mode="wait" for steganimation

**Fil:** `src/components/RequestFreelancerModal.tsx`

- Byt `AnimatePresence mode="popLayout"` (rad 566) till `mode="wait"`
- Detta saker att varje steg far sin naturliga hojd i DOM:en innan nasta steg visas
- Scrollcontainern (`overflow-y-auto`, rad 565) kan da korrekt berakna hojden och tillata scroll

### 3. Sakerstall att scroll aterstralls vid stegbyte

- Lagg till en `useEffect` eller `ref`-baserad scroll-reset: nar `currentStep` andras, scrolla tillbaka till toppen av scrollcontainern
- Detta forhindrar att anvandaren hamnar mitt i en lang lista nar de gar tillbaka fran underkategorier

---

## Tekniska detaljer

### ServiceCategoryPicker.tsx

```text
Rad 194: <div className="relative overflow-hidden">
  Andras till: <div className="relative">

Rad 195: <AnimatePresence mode="popLayout" ...>
  Andras till: <AnimatePresence mode="wait" ...>

motion.div-animationerna andras fran x-baserade slides till
opacity-baserade fades (initial/exit: opacity 0, animate: opacity 1)
```

### RequestFreelancerModal.tsx

```text
Rad 565-566:
  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain relative">
    <AnimatePresence mode="popLayout" ...>

Andras till:
  <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
    <AnimatePresence mode="wait" ...>

Ny useEffect:
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [currentStep]);
```

### Resultat

- Alla 15 kategorier i rutnatet syns utan att klippas
- Underkategorilistorna gar att scrolla genom helt
- Scroll aterstralls till toppen vid varje stegbyte
- Animationerna behaljs men med fade istallet for slide (enklare, inga overflow-problem)

