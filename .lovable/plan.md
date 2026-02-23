
# Apple-inspirerad Dark Mode Redesign

## Sammanfattning
En heltackande visuell uppgradering av hela Frilanshem till en Apple-inspirerad dark mode-estetik med monokrom fargsattning, SF Pro Text-typsnitt och en lugn, exklusiv kansla.

## Vad som andras

### Farger och tema
- Bakgrund: fran #050505 till #0F0F10 (mjukare morkt)
- Kort och sektioner: #1C1C1E (glasmorfiism-stil)
- Primar text: #F5F5F7 (mjuk vit)
- Sekundar text: #A1A1A6
- Borders: #2A2A2E (subtila linjer)
- Inga blaa eller guld-accenter -- helt monokromt

### Typsnitt
- Alla texter byter till SF Pro Text som forsta val
- Fallback: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif
- Font weights: 400 (normal), 500 (medium), 600 (semibold) -- ingen tung bold
- Line-height: 1.5-1.7 for brodtext, 1.1-1.2 for rubriker

### Knappar och interaktion
- Primara knappar: vit bakgrund, svart text
- Sekundara knappar: transparent med vit border
- Hover: subtil invert (vit till ljusgra)
- Mjuk animation: scale 1.02 + subtil shadow

### Layout och spacing
- Generos whitespace mellan sektioner (okad padding)
- Mjuka horn: border-radius 16-20px
- Glasmorfism-kort: semi-transparent bakgrund + backdrop-blur
- Subtil depth via mjuka shadows

---

## Tekniska detaljer

### Filer som andras

**1. `tailwind.config.ts`**
- Uppdatera fontFamily.sans till SF Pro Text-prioriterad stack
- Oka standard border-radius till 1rem (16px)

**2. `src/index.css`**
- Uppdatera CSS-variabler i .dark-temat:
  - --background: #0F0F10
  - --card: #1C1C1E
  - --foreground: #F5F5F7
  - --muted-foreground: #A1A1A6
  - --border: #2A2A2E
  - --input: #1C1C1E
  - Ta bort gold-variabler eller ersatt med gra toner
- Uppdatera body font-family
- Uppdatera heading-klasser med SF Pro Text, justerade letter-spacing och line-height
- Oka section-padding for mer whitespace

**3. `index.html`**
- Uppdatera critical CSS font-family till SF Pro Text
- Uppdatera skeleton-farger till nya paletten (#0F0F10, #1C1C1E)

**4. `src/components/AnimatedBackdrop.tsx`**
- Byt bg-[#050505] till #0F0F10
- Justera gradient-mesh opaciteter for mjukare overgangar

**5. `src/components/Header.tsx`**
- Uppdatera bakgrundsfarger for mjukare Apple-kansla
- Mobilmeny: glas-effekt med #1C1C1E bakgrund

**6. `src/components/Hero.tsx`**
- Textfarger till #F5F5F7
- Font-weight justerat till 600 (inte 700)

**7. `src/components/HowItWorks.tsx`**
- Kort: bg #1C1C1E med backdrop-blur, border #2A2A2E
- Okad border-radius till 20px
- Sektionsbakgrund till #0F0F10

**8. `src/components/WhyFrilanshem.tsx`**
- Sektionsbakgrund till #0F0F10
- Text i #F5F5F7 / #A1A1A6

**9. `src/components/FAQ.tsx`**
- Accordion-kort: #1C1C1E med border #2A2A2E
- Kategori-tabs: monokrom stil utan guld-accent
- border-radius 16px

**10. `src/components/Contact.tsx`**
- Formular-kort: #1C1C1E/80 med backdrop-blur
- Input-falt: #1C1C1E med border #2A2A2E
- Sektionsbakgrund #0F0F10

**11. `src/components/Footer.tsx`**
- Gradient fran #0F0F10 till #0A0A0B
- Border #2A2A2E
- Textfarger: #F5F5F7 / #A1A1A6

**12. `src/components/SectionHeader.tsx`**
- Text till #F5F5F7
- Ta bort referens till text-gold-accent

**13. `src/components/StickyCTA.tsx`**
- Knapp-stil: vit bg, svart text, subtil shadow

**14. `src/components/ForCompanies.tsx`**
- Ikoner och kort i monokrom
- Trust-indikatorer i #1C1C1E-kort

**15. `src/components/FreelancerCategories.tsx`**
- Kort i #1C1C1E, border #2A2A2E
- Ikoner i vit/gra

**16. `src/components/Testimonials.tsx`**
- Ta bort alla guld-farg-referenser
- Kort i #1C1C1E med glasmorfism
- Stjarnor i vit istallet for guld

**17. `src/components/CookieBanner.tsx`**
- Bakgrund #1C1C1E med backdrop-blur
- Border #2A2A2E

**18. `src/components/RequestFreelancerModal.tsx`**
- Dialog-bakgrund #1C1C1E
- Inputs och formular i monokromt Apple-tema

**19. `src/components/ui/button.tsx`**
- Hover-effekt med subtil scale och shadow

### Uppskattning
Totalt ca 19 filer. Ingen funktionell andring -- enbart visuell uppgradering.
