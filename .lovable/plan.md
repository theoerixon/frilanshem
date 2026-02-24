

# Fixa videoladdning på mobil

## Problem
Mobilwebbläsare (särskilt iOS Safari) blockerar ibland autoplay av video, vilket visar en play-knapp istället. Dessutom kan videon ibland inte laddas ordentligt, vilket lämnar en tom bakgrund.

## Lösning
Bygga en robust videoladdning med programmatisk uppspelning och en fallback-bakgrund som alltid ser premium ut -- även om videon inte laddar.

## Tekniska ändringar

### 1. Hero.tsx (startsidan)
- Byt från `motion.video` till en vanlig `<video>` med `ref`
- Lägg till `useEffect` som programmatiskt anropar `video.play()` med felhantering
- Sätt `preload="auto"` och `webkit-playsinline` för iOS-kompatibilitet
- Lägg till en mörk bakgrundsfärg (`bg-[#0F0F10]`) på video-containern som fallback, så det alltid ser snyggt ut
- Behåll fade-in-animationen via CSS transition istället för framer-motion på video-elementet

### 2. ForFreelancersPage.tsx (frilansarsidan)
- Samma förbättringar: programmatisk `.play()`, `preload="auto"`, `webkit-playsinline`
- Byt från `motion.video` till vanlig `<video>` med ref
- Mörk bakgrund som fallback

### 3. Båda sidor -- nyckelkod

```typescript
const videoRef = useRef<HTMLVideoElement>(null);
const [videoLoaded, setVideoLoaded] = useState(false);

useEffect(() => {
  const video = videoRef.current;
  if (!video) return;

  const playVideo = async () => {
    try {
      await video.play();
    } catch (err) {
      console.log("Autoplay blocked, video will show as background");
    }
  };

  if (video.readyState >= 3) {
    setVideoLoaded(true);
    playVideo();
  } else {
    video.addEventListener("loadeddata", () => {
      setVideoLoaded(true);
      playVideo();
    });
  }
}, []);
```

```html
<video
  ref={videoRef}
  src={videoSrc}
  loop
  muted
  playsInline
  webkit-playsinline=""
  preload="auto"
  className={`w-full h-full object-cover transition-opacity duration-1000 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
/>
```

### Visuell fallback
- Video-containern har alltid `bg-[#0F0F10]` som bakgrund
- Gradient-overlays och texten syns oavsett om videon laddas eller inte
- Upplevelsen förblir premium även utan video

