
# Lagg till "Om oss"-sektion pa startsidan

## Vad som gors

En kort, fortroendegivande "Om oss"-sektion laggs till pa startsidan mellan Hero och "Sa fungerar det"-sektionen. Den ateranvander den befintliga `About`-komponenten men anpassas for att passa battre som en kompakt sektion pa startsidan.

## Andringar

### 1. Uppdatera `About.tsx` for att matcha det morka premiumtemat
- Andra textfarger till `text-white` och `text-white/70` for att fungera mot den morka bakgrunden (enligt designsystemets riktlinjer)
- Behalla statistik-sektionen (150+ frilansare, 500+ projekt, 99% nojda kunder)
- Anvanda `motion`-animeringar som redan finns

### 2. Lagg till About-komponenten i `Index.tsx`
- Lazy-ladda `About`-komponenten precis som ovriga sektioner
- Placera den mellan `Hero` och `HowItWorks` i renderingsordningen
- Inkludera den i samma `Suspense`-block

## Tekniska detaljer

**Filer som andras:**
- `src/pages/Index.tsx` -- importera och rendera About-komponenten
- `src/components/About.tsx` -- uppdatera fargerna for att matcha det morka temat (vit text, transparenta bakgrunder)

**Sektionsordning pa startsidan efter andringen:**
1. Hero
2. Om oss (ny)
3. Sa fungerar det
4. Omdomen
5. FAQ
6. Kontakt
