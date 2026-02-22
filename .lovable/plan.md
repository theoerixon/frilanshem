

# Uppdatera typsnitt till SF Pro Text

## Sammanfattning
Byta huvudtypsnitt over hela sajten till SF Pro Text for en enhetlig, premium Apple-inspirerad estetik. SF Pro Text ar redan listat i font-stacken men inte prioriterat -- planen ar att flytta det till forsta position och optimera typografin.

## Andringar

### 1. `tailwind.config.ts` -- Uppdatera font-family
Flytta "SF Pro Text" till forsta position i `fontFamily.sans`, foljt av "SF Pro Display" som fallback for rubriker, sedan Inter och system-ui.

```
sans: ['SF Pro Text', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'system-ui', 'sans-serif']
```

### 2. `src/index.css` -- Uppdatera body och rubrik-typsnitt
- Andra `body`-fonten till att prioritera SF Pro Text
- Andra alla rubrikklasser (`heading-hero`, `heading-xl`, `heading-lg`, `heading-md`) till SF Pro Text forst
- Justera `letter-spacing` och `font-weight` for premium-kansla med SF Pro Text

### 3. `index.html` -- Uppdatera critical CSS
Andra den inline `font-family`-deklarationen i body-stylen fran nuvarande ordning till SF Pro Text forst.

---

## Tekniska detaljer

- SF Pro Text ar Apple:s systemtypsnitt och finns tillgangligt pa macOS/iOS utan extra nedladdning
- Pa Windows/Android faller det tillbaka till Inter och system-ui, vilket ger en liknande premium-kansla
- Ingen extern font-laddning behovs, vilket ger noll prestandapaverkan
- Totalt 3 filer andras: `tailwind.config.ts`, `src/index.css`, `index.html`

