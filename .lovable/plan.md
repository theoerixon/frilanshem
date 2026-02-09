

# Plan: Interaktiv Karta-Dashboard för Frilansare

## Sammanfattning
Omdesigna frilansarens dashboard med en interaktiv karta över Sverige som visar tillgängliga uppdrag. Kartan kommer visa bubblor med antal uppdrag per region och vara synkroniserad med uppdragslistan.

## Hur det kommer fungera

### Användarupplevelse
1. **Kartvy**: En snygg SVG-karta över Sverige visas på vänster sida
2. **Bubblor på kartan**: Varje län som har uppdrag visar en bubbla med antal
3. **Klickbar navigering**: 
   - Klicka på ett län (t.ex. Västra Götaland) → Visa kommuner
   - Klicka på en kommun (t.ex. Göteborg) → Visa alla uppdrag i det området
4. **Synkroniserad lista**: Höger sida visar uppdrag filtrerade efter valt område
5. **Breadcrumb-navigation**: "Sverige → Västra Götaland → Göteborg" för enkel tillbaka-navigering

### Layout (Desktop)
```text
┌─────────────────────────────────────────────────────────────┐
│  Header: Frilanshem                                         │
├───────────────────────────────┬─────────────────────────────┤
│                               │                             │
│      🗺️ KARTA ÖVER SVERIGE    │   📋 UPPDRAGSLISTA          │
│                               │                             │
│    ┌─────┐                    │   ┌──────────────────────┐  │
│    │  3  │ ← Bubbla           │   │ Uppdrag 1           │  │
│    └─────┘   (Västra Götaland)│   │ Göteborg • Design   │  │
│                               │   └──────────────────────┘  │
│         ┌──┐                  │   ┌──────────────────────┐  │
│         │1 │ ← Stockholm      │   │ Uppdrag 2           │  │
│         └──┘                  │   │ Mölndal • Webb      │  │
│                               │   └──────────────────────┘  │
│                               │                             │
├───────────────────────────────┴─────────────────────────────┤
│  Breadcrumb: Sverige > Västra Götaland                      │
└─────────────────────────────────────────────────────────────┘
```

---

## Tekniska Detaljer

### 1. Databasändringar
Lägga till geografiska fält i `assignments` och `freelancer_requests`:

```sql
-- Ny kolumn för län, kommun och stad
ALTER TABLE assignments 
ADD COLUMN county TEXT,           -- Län (t.ex. "vastra_gotaland")
ADD COLUMN municipality TEXT,     -- Kommun (t.ex. "goteborg")  
ADD COLUMN city TEXT;             -- Stad (t.ex. "Göteborg")

ALTER TABLE freelancer_requests
ADD COLUMN county TEXT,
ADD COLUMN municipality TEXT,
ADD COLUMN city TEXT;
```

**Sveriges 21 län** kommer vara fördefinierade med ID och namn.

### 2. Nya Komponenter

#### `SwedenMap.tsx`
- SVG-baserad interaktiv karta
- Visar alla 21 svenska län som klickbara områden
- Bubblor med antal uppdrag per län
- Hover-effekter och animationer
- Zoom-funktion för att visa kommuner

#### `MapDashboard.tsx`
- Huvudcontainer med tvåkolumnslayout
- Hanterar state för valt län/kommun/stad
- Synkroniserar filtrering mellan karta och lista

#### `LocationBreadcrumb.tsx`
- Visar aktuell navigeringsväg
- Klickbar för att gå tillbaka

#### `FilteredAssignmentList.tsx`
- Listar uppdrag baserat på kartval
- Visar antal träffar
- Smooth scroll och animationer

### 3. Geodata
Skapa en statisk datafil med Sveriges geografiska struktur:

```typescript
// src/data/swedenGeoData.ts
export const SWEDISH_COUNTIES = {
  stockholm: {
    name: "Stockholms län",
    municipalities: {
      stockholm: { name: "Stockholm", cities: ["Stockholm", "Kista", "Bromma"] },
      solna: { name: "Solna", cities: ["Solna", "Hagalund"] },
      // ...
    }
  },
  vastra_gotaland: {
    name: "Västra Götalands län",
    municipalities: {
      goteborg: { name: "Göteborg", cities: ["Göteborg", "Angered", "Majorna"] },
      molndal: { name: "Mölndal", cities: ["Mölndal"] },
      // ...
    }
  },
  // ... alla 21 län
};
```

### 4. Uppdatera Ansökningsformuläret
Lägga till platsval i `RequestFreelancerModal.tsx`:
- Nytt steg: "Var befinner du dig?"
- Dropdown: Välj län → kommun → stad
- Spara till databasen

### 5. Befintliga Flikar Bevaras
De andra flikarna (Portfolio, Profil, Abonnemang, Gemenskap) behålls men flyttas till en sidopanel eller meny.

---

## Implementation (Steg-för-steg)

### Fas 1: Databasmigrering
1. Skapa migrering för nya kolumner i `assignments` och `freelancer_requests`
2. Uppdatera `assignments_public` view

### Fas 2: Geodata
1. Skapa `src/data/swedenGeoData.ts` med alla län, kommuner och städer
2. Skapa SVG-kartdata för Sverige

### Fas 3: Kartkomponent
1. Bygga `SwedenMap.tsx` med interaktiv SVG
2. Implementera bubblor med antal uppdrag
3. Lägg till klick-hantering och zoom

### Fas 4: Dashboard-omdesign
1. Skapa `MapDashboard.tsx` med tvåkolumnslayout
2. Implementera synkroniserad filtrering
3. Lägg till breadcrumb-navigation
4. Behåll tillgång till övriga flikar via meny

### Fas 5: Formuläruppdatering
1. Lägg till platsval i ansökningsformuläret
2. Validera och spara platsinformation

---

## Fördelar
- **Visuellt**: Snyggt och minimalistiskt med kartfokus
- **Användarvänligt**: Enkelt att se var uppdrag finns
- **Effektivt**: Snabb filtrering per geografiskt område
- **Skalbart**: Lätt att lägga till fler filter i framtiden

