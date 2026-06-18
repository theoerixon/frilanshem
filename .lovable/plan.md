## Mål

Gör så att inloggade frilansare själva kan välja sina kategorier (samma lista som kunder ser när de söker frilansare). Eventuella egna kategorier som kunder skrivit in samlas under "Övriga kategorier". På fliken "Sök uppdrag" filtreras uppdrag automatiskt till frilansarens valda kategorier — men man kan enkelt byta filter för att leta efter andra kategorier.

## Vad som byggs

### 1. Profilen — "Mina kategorier" blir interaktiv
- I fliken **Profil** ersätts den nuvarande statiska rutan med en premium-väljare.
- Två sektioner:
  - **Standardkategorier** — grupperade (Bygg & Renovering, Städning, m.fl.) precis som i kundens ansökningsformulär.
  - **Övriga kategorier** — visar unika "fria" kategorier som kunder skrivit in själva. Frilansaren kan välja vilka av dessa hen vill bevaka.
- Val sparas direkt med en mjuk "Sparad ✓"-bekräftelse. Premium look: piller-knappar, dark mode, subtila hover/active states.

### 2. Sök uppdrag — smartare standardfilter
- Filterraden får ett nytt **kategorifilter** (alla kategorier inkl. "Övriga").
- När man öppnar fliken: filtret är förvalt till **"Mina kategorier"** (alla kategorier som freelancern valt).
- Ett klick byter till "Alla kategorier" eller en specifik kategori — så man enkelt kan söka utanför sin egen lista.
- Länsfiltret finns kvar.

### 3. Kundflödet får stöd för "Övrigt"
- När en kund väljer "Övrigt" och skriver en egen kategori sparas den med en flagga `is_custom_category=true` så den dyker upp under "Övriga kategorier" hos frilansare.

## Teknisk sammanfattning

- **Databasmigrering**: Kolumnerna `freelancer_categories.category` och `assignments.required_category` byts från enum (endast 6 värden) till `TEXT` för att rymma hela katalogen + fria värden. Funktionen `is_verified_for_category`, vyn `assignments_public` och berörda funktioner skrivs om med `text`-parameter.
- **Nytt fält**: `assignments.is_custom_category BOOLEAN DEFAULT false`.
- **Ny RPC**: `set_my_categories(text[])` så frilansaren kan uppdatera sina egna kategorier säkert (SECURITY DEFINER, kontrollerar `auth.uid()`).
- **Frontend**: `ProfileCard` får en ny `CategoryPicker`-sektion; `PremiumMapDashboard` får kategorifilter; `Dashboard.tsx` skickar in frilansarens kategorier; `RequestFreelancerModal` markerar custom-kategori vid insert.

## Påverkan

- Befintliga data bevaras (enum-värden konverteras till text).
- Ingen funktionalitet tas bort.
- Designen följer Apple-monochrome-temat (mörk bakgrund, vita accenter, mjuka övergångar).

Säg till om något ska justeras innan jag bygger.
