# Samordna alla mejl till Frilanshems premiumstil

## Vad som ändras

1. Ta bort ordet **”Kvalitetsgranskade”** och böjningar av det från samtliga utgående mejl, utan att ändra webbplatsens övriga texter.
2. Ge alla kund-, frilansar-, support-, uppdrags-, abonnemangs- och kontomejl ett konsekvent Frilanshem-uttryck:
   - mörk monokrom huvuddesign med tydliga ytor, tunna kanter och mer genomarbetad typografi
   - enhetlig logotyp, rubrikhierarki, knappar, informationsrutor och sidfot
   - bättre läsbarhet och mobilanpassning i vanliga mejlklienter
3. Förfina de sex kontomejlen (verifiering, återställning, inbjudan, magisk länk, e-postbyte och säkerhetskod) med samma varumärkeston. Deras yttersta bakgrund förblir vit för maximal kompatibilitet.
4. Behålla all befintlig utskickslogik, mottagare, säkerhetskontroller och tidpunkter oförändrade.
5. Publicera de uppdaterade mejlfunktionerna och verifiera att ordet inte längre finns i någon mejlmall.

## Teknisk detalj

- Återanvänd en gemensam mejldesign där funktionernas struktur tillåter det; äldre specialmallar uppdateras till samma visuella tokens.
- Ändringar begränsas till filer som bygger eller skickar mejl under `supabase/functions`.
- Kontrollera TypeScript, aktuell byggstatus och gör en full textsökning före leverans.
