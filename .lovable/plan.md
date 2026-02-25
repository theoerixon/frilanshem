

# Sakerstall att besokare alltid ser senaste versionen

## Problem
PWA:ns service worker cachar sidan och kan visa en gammal version for besokare, aven efter en ny deploy. Nuvarande konfiguration (`registerType: "autoUpdate"`) uppdaterar service workern i bakgrunden, men besokaren ser den gamla versionen tills de laddar om sidan manuellt.

## Losning
Tre andringar som tillsammans garanterar att besokare alltid far den senaste versionen:

### 1. Tvinga omedelbar aktivering av ny service worker
Lagg till `skipWaiting: true` och `clientsClaim: true` i Workbox-konfigurationen sa att den nya service workern tar over direkt utan att vanta pa att gamla flikar stangs.

### 2. Automatisk omladdning vid uppdatering
Registrera en lyssnare i `src/main.tsx` som upptacker nar en ny service worker har aktiverats och automatiskt laddar om sidan, sa besokaren aldrig sitter kvar pa en gammal version.

### 3. Cache-busting meta-taggar
Lagg till `<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">` i `index.html` for att forhindra att webblasar-cachen (utanfor service workern) sparar gamla HTML-sidor.

---

## Tekniska detaljer

### Fil 1: `vite.config.ts`
Lagg till i `workbox`-blocket:
- `skipWaiting: true` - Ny SW tar over direkt
- `clientsClaim: true` - Tar kontroll over alla oppna flikar

### Fil 2: `src/main.tsx`
Lagg till kod som lyssnar pa `controllerchange`-eventet fran service workern och gor `window.location.reload()` nar en ny version ar tillganglig.

### Fil 3: `index.html`
Lagg till tre meta-taggar i `<head>`:
- `Cache-Control: no-cache, no-store, must-revalidate`
- `Pragma: no-cache`
- `Expires: 0`

Detta sakerstaller att HTML-dokumentet aldrig cachas av webblasaren, medan JS/CSS/bilder fortfarande cachas effektivt med hash-baserade filnamn fran Vite.
