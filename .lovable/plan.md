

# Ta bort Google-recensionsknappen och lagg till Google-recensionslank i slutfort-mejlet

## Oversikt
Tar bort den flytande Google-recensionsknappen fran startsidan och lagger istallet till en Google-recensionslank i mejlet som skickas till kunden nar ett uppdrag markeras som slutfort. Mejlet far ocksa ett tackmeddelande.

## Andringar

### 1. Ta bort GoogleReviewButton fran Index.tsx
- Ta bort lazy-importen av `GoogleReviewButton`
- Ta bort renderingen av `<GoogleReviewButton ... />` fran JSX

### 2. Ta bort komponentfilen
- Radera `src/components/GoogleReviewButton.tsx`

### 3. Uppdatera slutfort-mejlet (Edge Function)
Uppdatera `supabase/functions/notify-assignment-completed/index.ts`:
- Lagg till ett tackmeddelande: "Tack for att du har valt att anvanda dig av Frilanshem"
- Lagg till en sektion med Google-recensionslank (`https://g.page/r/CZ6wAokXuFgWEAE/review`) under det befintliga omdome-blocket, med text som "Betygsatt oss garna pa Google" och en knapp som lankar dit
- Behall befintlig reviewUrl for intern Frilanshem-omdome

## Tekniska detaljer

### Index.tsx
- Rad 21: Ta bort `const GoogleReviewButton = lazy(...)` 
- Rad 69: Ta bort `<GoogleReviewButton googleBusinessUrl="..." />`

### notify-assignment-completed/index.ts
- Lagg till tacksektionen efter omdome-blocket (rad ~118-122)
- Ny Google-recensionssektion med samma monokroma dark-theme-stil
- Uppdatera SMS-texten med tackmeddelande

