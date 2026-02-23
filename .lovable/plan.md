
## Plan: Separata hero-videor for desktop och mobil

### Sammanfattning
Desktop-användare ser den nya videon (Video_2.mp4), medan mobilanvändare fortsätter se den nuvarande videon.

### Steg

1. **Kopiera den nya videon** till `src/assets/hero-video-desktop.mp4`

2. **Uppdatera `Hero.tsx`**
   - Importera båda videorna (`hero-video.mp4` för mobil, `hero-video-desktop.mp4` för desktop)
   - Använd `useIsMobile()` hooken som redan finns i projektet
   - Sätt `src` på video-elementet dynamiskt baserat på om användaren är på mobil eller desktop

### Tekniska detaljer

- Hook: `useIsMobile()` från `src/hooks/use-mobile.tsx` (breakpoint: 768px)
- Mobilvideo: `src/assets/hero-video.mp4` (befintlig)
- Desktopvideo: `src/assets/hero-video-desktop.mp4` (ny fil)
- Video-elementets `src` sätts med: `isMobile ? heroVideoMobile : heroVideoDesktop`
- `key={isMobile ? "mobile" : "desktop"}` läggs på video-elementet så att det laddar om vid byte
