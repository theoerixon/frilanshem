# Roadmap

- [x] Gjort fältnamnen i kontaktformulären tydligare: ren vit text, 15 px, medium vikt och lätt letter-spacing; "valfritt" som dämpad undertext och platshållare med högre kontrast. Kontrollerat i mobil- och desktopvy.

- [x] Tagit bort Border Beam från båda "Ansök gratis"-knapparna på startsidan (hero och fasta knappen vid scroll); ren vit pill utan roterande ljus, kontrollerat i mobilvy och bygget rent.

- [x] Gjort villkorsrutan vid frilansarkonto kompakt: en rad med inline-länkar, 29 px hög i mobil- och desktopvy; kryssruta centrerad, knappen låses upp vid godkännande.

- [x] Lagt till Border Beam på "Ansök gratis" i hero och på den fasta knappen som kommer upp vid scrollning; ljus kant och mjuk glöd roterar runt båda knapparna, kontrollerat i mobil- och desktopvy.

- [x] Åtgärdat registreringens verifieringsmejlgräns till 100/timme med mejlverifiering kvar; felmeddelandet förklarar nu mejlgränser och nästa steg. Tre tester och mobiltest av observerat 429-fel godkända.
- [ ] Kontrollera ny registrering genom verklig inkorg efter höjd mejlgräns; kräver mottagarens verifieringslänk.

- [x] Rättat ömsesidigt kontaktutbyte: acceptmejlen använder aktivt mejlskick, rätt mottagare och kundens kontaktperson; bekräftelse först när båda utskick lyckats. Två tester godkända, funktionen driftsatt.
- [ ] Verifiera kontaktutbytet med verkligt accepterat uppdrag och båda inkorgar; inga uppdrag finns för ett verkligt flödestest. Frilansarnas telefonnummer saknas i nuvarande profiler, så kundmejlet kan endast dela deras e-post tills telefon fyllts i.

- [x] Kontrollera betalsätt och åtgärda falsk betalningsbekräftelse; kort/Klarna laddar i riktiga kassan, obetalt konto visar inte lyckad betalning. Atomiska uppdragsgränser 3/5/obegränsat samt en aktiv åt gången testade isolerat; fyra betalningsfunktioner driftsatta.
- [ ] Verifiera verkliga köp med Apple Pay, Google Pay, Klarna och kort samt tillgång efter betalning; kräver betalningsgodkännande och kompatibla enheter.

- [x] Optimera mobilregistrering: större tryckytor, separata villkorslänkar, felfokus och tydlig mejladress vid verifiering; mobilkontroll i tre storlekar med simulerat registreringssvar. Verklig inkorg och telefonens tangentbord ej testade.

- [x] Kontrollera nyregistrering och åtgärda fel i länkar/återkoppling; formulär och verifierad inloggning testade, verkliga nya registreringar bekräftade i loggar. Ny registrering genom inkorg ej testad.

- [x] Visa korrekt betalt abonnemangsval efter förbrukad provperiod och kontrollera betalningsrutan på kontot utan betalning.

- [x] Fixa vita knappar i kvittomejl, kontrollera Gmail-skyddet och driftsätt berörda mejlfunktioner.
- [x] Slutkontrollera Om oss efter borttagen topptext och ta bort avdelaren före fakturering på För frilansare.

- [x] Fixa att abonnemangskorten under Plan inte blir blanka vid mobilscroll.
- [x] Ge sektionerna på För frilansaren mer genomarbetad luft och rytm.
- [x] Ta bort ”Kvalitetsgranskade” från alla mejl och samordna samtliga utskick till premiumstil.
- [x] Säkerställ svart mejltema för alla mottagare, skydda mot automatisk färginvertering och driftsätt berörda utskick (16 funktioner; kundmejl kontrollerade i ljust/mörkt visningsläge, faktisk inkorg ej tillgänglig).

- [x] Få alla fyra animationer i Steg 1–4 att alltid rulla i loop på mobil.
- [x] UX-buggfixar: kundportalen nåbar via "Min förfrågan" i menyn, chatt-scroll, signatur/utkast återställs, godkännande syns direkt, felkort i dashboard, trimmad e-post vid inloggning.
- [ ] Första annonskampanjen: väntar på svar om mål och område.
- [x] Ta bort "Min förfrågan"-knappen, kundportalen/kundchatten och koden ur kundmejlet; kontaktuppgifter direkt i acceptmejlet. Undertexten på telefonsteget: frilansaren når kunden via telefon.
- [x] Ta bort frilansarens förhandlingschatt, kodruta, prisförslag och signering; behåll kontaktuppgifter och slutförande.
