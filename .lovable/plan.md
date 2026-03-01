
# Flytande Google-recensionsknapp

## Oversikt
En sofistikerad, flytande knapp som alltid ar synlig i nedre hogra hornet pa sidan och leder besokare till er Google Business-profil for att lamna en recension.

## Design
- Placeras i nedre hogra hornet (fixed position, `bottom-6 right-6`)
- Syns efter att besokaren scrollat forbi hero-sektionen (samma logik som StickyCTA)
- Rund, glassmorfism-stil med Google-ikon (femuddig stjarna) och subtil glod
- Vid hovring: expanderar mjukt fran ikon-only till ikon + text "Lamna en recension"
- Smooth framer-motion-animationer: fade in/out, scale, width-expansion
- Monokrom premium-estetik som matchar ovriga CTA-knappar
- Responsiv: pa mobil visas bara ikonen, pa desktop expanderar den vid hover

## Tekniska detaljer

### Ny komponent: `src/components/GoogleReviewButton.tsx`
- Flytande knapp med `position: fixed`, `bottom-6 right-6`, `z-40` (under StickyCTA som ar z-50)
- Anvander samma scroll-synlighetslogik som `StickyCTA` (visa efter hero, dolj vid footer)
- Klick oppnar Google Business-recensionslank i ny flik (`window.open(url, '_blank')`)
- Lucide `Star`-ikon som huvudikon
- Framer Motion for:
  - Entry/exit-animation (fade + slide up)
  - Hover-expansion fran cirkel till pill-form med text
  - whileHover scale och skugga
- Glassmorfism-bakgrund: `bg-white/10 backdrop-blur-md border border-white/20`

### Andring i `src/pages/Index.tsx`
- Lazy-importera `GoogleReviewButton`
- Rendera inuti befintliga `Suspense`-blocket langst ner
- Google Business URL skickas som prop

### Positionering relativt till StickyCTA
- StickyCTA: `bottom-6 left-1/2` (centrerad)
- GoogleReviewButton: `bottom-6 right-6` (hogra hornet)
- Ingen visuell konflikt
