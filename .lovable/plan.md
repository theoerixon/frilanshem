# Samma text i delning som i sökresultat

Idag visar sökresultatet en text och delningsförhandsvisningen (Social) en annan. Målet är att båda visar exakt samma rubrik och beskrivning.

## Text som ska gälla överallt för startsidan

- Rubrik: Frilanshem – Hitta Frilansare i Sverige
- Beskrivning: Frilanshem kopplar ihop företag och privatpersoner med kvalitetsgranskade frilansare. Snabbt, enkelt och tryggt.

## Vad som ändras

- Delningsrubriken och delningsbeskrivningen på startsidan sätts till texten ovan (både för Facebook/LinkedIn-typen och X/Twitter-typen).
- Startsidans egna inställningar i appen (som idag skriver över med "Hitta Kvalitetsgranskade Frilansare i Sverige" och en annan beskrivning) sätts till samma text, så inget skriver över i efterhand.
- Inget annat rörs: bilder, adresser, sidinnehåll och övriga sidor lämnas som de är.

## Tekniska detaljer

- `index.html`: uppdatera `meta name="title"`, `og:title`, `og:description`, `twitter:title`, `twitter:description` (inkl. den dubblerade twitter-raden längre ned) så alla matchar `<title>` och `meta name="description"`.
- `src/pages/Index.tsx`: sätt `title` och `description` i `<SEO />` till samma värden. `SEO.tsx` speglar redan title/description till og- och twitter-taggar, så ingen ändring behövs där.
