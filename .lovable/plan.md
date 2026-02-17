

## Nollstallning av "Ansok gratis"-formularet vid stangning + UX-forbattringar

### 1. Formularet nollstalls alltid vid stangning

**Problem:** Nar man stanger formularet (via X-knappen, klickar utanfor, eller trycker Escape) nollstalls bara steget men inte formulardata. Dessutom aterstar draft-persistensen sparad data nar formularet oppnas igen, sa man hamnar mitt i ett gammalt utkast.

**Losning:** Ersatt alla `onOpenChange`-anrop med `handleClearAndClose` sa att `form.reset()` och `localStorage.removeItem(STORAGE_KEY)` alltid kors vid stangning. Detta galler:
- Mobil: X-knappen (step 0), stang-knappen (hoger), och Dialogs `onOpenChange`
- Desktop: Dialogs `onOpenChange`
- Draft-persistensen tas bort sa formularet alltid borjar fran borjan

**Filer som andras:**
- `src/components/RequestFreelancerModal.tsx`

### 2. UX-genomgang och forbattringar

Efter genomgang av alla sidor ar den overordnade kvaliteten hog. Foljande smarre forbattringar hojder upplevelsen ytterligare:

**a) Ta bort draft-aterstallning helt**
- Kommentera bort eller ta bort `useEffect` som laser fran `localStorage` (rad 160-175)
- Formularet ska alltid starta rent

**b) Saker att aterstallningen ar komplett**
- `handleClearAndClose` kor redan `form.reset()`, `clearDraft()`, och `setCurrentStep(0)` -- detta ar korrekt
- Lagg till `setShowLocationDetails(false)` for att aven nollstalla plats-detaljer

---

### Teknisk sammanfattning

Andringar i `RequestFreelancerModal.tsx`:

1. **Rad 160-175**: Ta bort eller inaktivera draft-aterstallning (useEffect som laser fran localStorage)
2. **Rad 231**: Uppdatera `handleClose` till att ocksa gora `form.reset()` och `clearDraft()`  
3. **Rad 232**: Lagg till `setShowLocationDetails(false)` i `handleClearAndClose`
4. **Rad 532 (mobil)**: Byt `onOpenChange` till en wrapper som kaller `handleClearAndClose`
5. **Rad 538, 550**: Byt `() => onOpenChange(false)` till `handleClearAndClose`
6. **Rad 639 (desktop)**: Byt `onOpenChange` till en wrapper som kaller `handleClearAndClose`

Resultatet: formularet borjar alltid fran steg 1 med tomma falt, oavsett hur man stanger det.

