# Ersätt "Mina kategorier" med en sparbar presentation (CV)

## Vad som ändras

**1. "Mina kategorier" tas bort från Profil-fliken**
Kategoriväljaren försvinner helt från frilansarens profil. Den används inte för matchning av uppdrag eller bevakningar (bevakning styrs av egna inställningar), så inget annat påverkas.

**2. Ny ruta: "Min presentation"**
På samma plats får frilansaren en premium-ruta där hen kan beskriva sig själv i fritext:
- Stort textfält med placeholder som guidar (erfarenhet, specialiteter, tidigare jobb)
- Teckenräknare (max 1000 tecken)
- Spara-knapp som bara aktiveras vid ändring, med tydlig sparad-bekräftelse
- Mjuk animation vid öppning/spara, samma monokroma mörka stil som resten av dashboarden

Texten sparas på frilansarprofilen (befintligt "bio"-fält, utökat till 1000 tecken).

**3. Presentationen skickas med i mejlet vid accepterat uppdrag**
När frilansaren godkänner ett uppdrag under "Sök" får uppdragsgivaren, precis som idag, ett mejl med kontaktuppgifter — nu även med frilansarens presentation i ett eget snyggt "Om frilansaren"-block. Saknas presentation utelämnas blocket helt.

Frilansarens mejl med uppdragsgivarens kontaktuppgifter är oförändrat.

## Teknisk detalj

- Ta bort `MyCategoriesPicker` från `ProfileCard.tsx` och `EditableProfileCard.tsx` (filen raderas).
- Ny komponent `src/components/dashboard/PresentationCard.tsx` som läser/skriver `freelancer_profiles.bio` via befintlig uppdateringslogik; monteras i Profil-fliken i `Dashboard.tsx`.
- `supabase/functions/notify-assignment-accepted/index.ts`: hämta även `bio` och rendera ett `presentationCard`-block i kundmejlet; deploya funktionen.
- Ingen schemaändring krävs (`bio` finns redan). Kategoritabellen lämnas orörd i databasen.
