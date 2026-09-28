# Fixa blanka abonnemangskort vid scroll

## Ändring
- Ta bort kortens transformbaserade entréanimation på mobil, där Chrome kan tappa renderingslagret under scroll.
- Stoppa de stora, kontinuerligt animerade glans- och blur-lagren på mobil men behåll kortens metalliska premiumutseende.
- Behåll nuvarande animationer och utseende på större skärmar.

## Kontroll
- Kontrollera Plan-vyn i mobil storlek genom upprepad scroll upp och ner.
- Säkerställ att kortens innehåll förblir synligt och att sidan fortfarande bygger utan fel.

## Teknisk detalj
Ändringen begränsas till abonnemangskortens presentation och mobilanpassade CSS. Ingen abonnemangs- eller betalningslogik ändras.
