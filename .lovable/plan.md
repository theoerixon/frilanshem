
# Slutfor Apple-monokrom redesign -- kvarvarande sidor

## Sammanfattning
Fem filer kvarstar som inte uppdaterades i forra rundan. Dessa behover anpassas till samma monokroma dark mode-palett (#0F0F10, #1C1C1E, #F5F5F7, #A1A1A6, #2A2A2E).

## Andringar

### 1. `src/pages/AboutUs.tsx`
- Byt `bg-secondary/30` till `bg-[#0F0F10]`
- Byt `bg-primary text-primary-foreground` kort till `bg-[#1C1C1E] border border-[#2A2A2E]` med vit text
- Byt `text-white/70` till `text-[#A1A1A6]`
- Byt `text-white` till `text-[#A1A1A6]` for brodtext och `text-[#F5F5F7]` for rubriker
- Byt `bg-primary/10` ikoner till `bg-white/10`
- Byt `text-primary` ikoner till `text-[#F5F5F7]`
- Uppdatera CTA-sektionens gradient till `from-[#0F0F10] to-[#0A0A0B]`
- Byt `bg-secondary/50` steg-kort till `bg-[#1C1C1E] border border-[#2A2A2E]`
- Numrerade cirklar: `bg-white text-black` istallet for `bg-primary text-primary-foreground`

### 2. `src/pages/Logout.tsx`
- Byt bakgrundsgradienten `from-slate-50 via-white to-blue-50/30 dark:from-background` till `bg-[#0F0F10]`
- Byt `bg-card` kortbakgrund till `bg-[#1C1C1E] border-[#2A2A2E]`
- Byt `bg-primary/10 border-primary/20` logocirkel till `bg-white/10 border-white/10`
- Byt `text-primary` countdown-siffra till `text-[#F5F5F7]`
- Byt `bg-muted` progress-bar bakgrund till `bg-[#2A2A2E]`
- Byt `bg-primary` progress-fill till `bg-white`

### 3. `src/pages/VerificationSuccess.tsx`
- Byt `text-amber-400` Sparkles till `text-[#A1A1A6]`
- Byt `text-primary/60` Sparkles till `text-[#A1A1A6]/40`
- Byt `bg-card border-border` kort till `bg-[#1C1C1E] border-[#2A2A2E]`
- Byt `bg-green-500/15 border-green-500/30` cirkel till `bg-white/10 border-white/20`
- Byt `text-green-500` CheckCircle till `text-[#F5F5F7]`
- Satt `text-foreground` titeln till `text-[#F5F5F7]`

### 4. `src/pages/NotFound.tsx`
- Byt `bg-muted` till `bg-[#0F0F10]`
- Byt `text-muted-foreground` till `text-[#A1A1A6]`
- Byt `text-primary` lank till `text-[#F5F5F7] hover:text-white`
- Satt rubrik `text-[#F5F5F7]`

### 5. `src/components/RequestFreelancerModal.tsx`
- Byt `bg-primary/10` i TappableCard selected-state till `bg-white/10`
- Byt `ring-primary/30` till `ring-white/20`
- Byt `text-primary` till `text-[#F5F5F7]`
- Byt `bg-muted/40` i bekraftelse-kort till `bg-[#1C1C1E]`
- Byt `bg-primary text-primary-foreground` stang-knapp till `bg-white text-black`
- Byt `text-primary` i "Lagg till kommun" lank till `text-[#F5F5F7]`

---

## Tekniska detaljer
- Totalt 5 filer andras
- Ingen funktionell andring -- enbart visuella uppdateringar
- Policy-sidorna (Terms, Privacy, GDPR, Cookie) arver redan ratt farger via CSS-variabler och behover inte andras
