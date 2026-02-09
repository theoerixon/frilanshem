

# Trustpilot-sektion med rullande omdomen

## Vad vi bygger
En ny sektion pa startsidan som visar era Trustpilot-omdomen i en snygg, automatiskt rullande karusell -- liknande den tidigare testimonial-sektionen men nu med Trustpilot-branding och data fran ert riktiga Trustpilot-konto.

## Tillvagagangssatt

Trustpilot erbjuder **TrustBox-widgets** som ar det officiella sattet att visa omdomen pa din hemsida. Det finns tva alternativ:

### Alternativ A: Officiell TrustBox-widget (rekommenderat)
- Anvander Trustpilots egna widget-script som laddas in pa sidan
- Automatisk synkronisering av omdomen -- alltid uppdaterat
- SEO-vanligt och forljer Trustpilots riktlinjer
- Kraver ert **Business Unit ID** fran Trustpilot Business-kontot

### Alternativ B: Custom-bygge med Trustpilot API
- Hamtar omdomen via Trustpilots API och visar dem i en egen design
- Mer kontroll over utseendet
- Kraver API-nyckel fran Trustpilot

**Vi gar med Alternativ A** da det ar enklast, sakrast och alltid uppdaterat.

## Teknisk plan

### Steg 1: Skapa TrustpilotWidget-komponent
Ny fil: `src/components/TrustpilotSection.tsx`
- Laddar Trustpilots TrustBox-script (`https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js`)
- Renderar en TrustBox-widget med rullande omdomen (t.ex. "Carousel" eller "Slider" typen)
- Trustpilot-logotyp och stjarnbetyg visas automatiskt
- Matchar sidans morkra tema med dark-mode konfiguration
- Responsiv for bade desktop och mobil

### Steg 2: Integrera pa startsidan
- Lazy-loada den nya komponenten i `src/pages/Index.tsx`
- Placera den mellan HowItWorks och FAQ (samma plats som den gamla testimonial-sektionen)

### Steg 3: Konfiguration
- Ni behover ange ert **Trustpilot Business Unit ID** (hittas i ert Trustpilot Business-konto under "Integrations" eller "Get your TrustBox")
- Detta ID ar publikt och kan lagras direkt i koden

## Vad ni behover gora
1. Logga in pa ert Trustpilot Business-konto
2. Ga till **Integrations > TrustBox widgets**
3. Kopiera ert **Business Unit ID** (ser ut som `4bf29a5e0000640005019860`)
4. Dela det med mig sa bygger jag in det

