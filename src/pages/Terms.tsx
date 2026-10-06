import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";

const Terms = () => {
  return (
    <PageTransition>
      <SEO
        title="Allmänna villkor"
        description="Läs Frilanshems allmänna villkor – villkor för användning av plattformen, ansvar och avtalsförhållanden mellan användare och Frilanshem."
        canonical="/villkor"
      />
      <div className="min-h-screen bg-background">
        <div className="container-custom py-12 md:py-20">
          <div>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Tillbaka till startsidan
          </Link>

          <h1 className="heading-1 mb-4">Allmänna villkor för Frilanshem</h1>
          <p className="text-muted-foreground mb-12">Senast uppdaterad: 2026-10-02</p>

          <div className="prose prose-lg max-w-none space-y-10">
            <section>
              <h2 className="heading-3 mb-4">1. Om tjänsten</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem tillhandahåller en digital plattform vars syfte är att förmedla kontakt mellan uppdragsgivare (företag eller privatpersoner) och frilansare. Frilanshem är inte part i det avtal som ingås mellan uppdragsgivare och frilansare, om inget annat uttryckligen anges skriftligen.
              </p>
              <p className="body-text text-muted-foreground mt-4">
                Tjänsten drivs av Frilanshem, enskild firma, innehavare Theo Åke Erik Kjellström, Vilkmansgatan 40, 549 66 Skövde, Sverige. Verksamheten är momsregistrerad i Sverige.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">2. Godkännande av villkor</h2>
              <p className="body-text text-muted-foreground">
                Genom att använda Frilanshems webbplats och tjänster godkänner du dessa allmänna villkor. Om du inte accepterar villkoren ska du inte använda tjänsten.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">3. Användarkrav</h2>
              <p className="body-text text-muted-foreground mb-4">
                För att använda tjänsten måste användaren:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Vara minst 18 år</li>
                <li>Ha rätt att ingå bindande avtal</li>
                <li>Lämna korrekt, fullständig och uppdaterad information</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Frilanshem förbehåller sig rätten att neka eller avsluta tillgång till tjänsten vid brott mot villkoren.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">4. Frilanshems roll</h2>
              <p className="body-text text-muted-foreground mb-4">
                Frilanshem är en digital plattform för matchning mellan uppdragsgivare och frilansare. Frilanshem är inte arbetsgivare åt frilansare, inte bemanningsföretag och normalt inte part i uppdragsavtalet mellan uppdragsgivare och frilansare.
              </p>
              <p className="body-text text-muted-foreground">
                Frilansaren är en självständig uppdragstagare. Frilanshem bestämmer inte arbetstider, leder inte det dagliga arbetet, kontrollerar inte hur arbetet utförs och garanterar ingen arbetsmängd eller inkomst.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">4a. Så uppstår ett uppdragsavtal</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Uppdragsgivaren skickar en förfrågan via plattformen.</li>
                <li>En frilansare accepterar uppdraget.</li>
                <li>Uppdragsgivaren godkänner frilansaren.</li>
                <li>Först när båda parter har accepterat uppstår ett bindande uppdragsavtal – direkt mellan uppdragsgivaren och frilansaren.</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Om uppdragsgivaren avvisar frilansaren, eller frilansaren tackar nej, uppstår inget avtal och förfrågan kan bli tillgänglig för andra frilansare. Ändringar av uppdraget efter godkännande, avbokning, avbrott eller uppdrag som inte slutförs regleras mellan parterna enligt deras överenskommelse och tillämplig lag. Parterna ansvarar själva för villkoren för det konkreta uppdraget, såsom pris, omfattning, tidplan och leverans.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">4b. Ansvar för uppdraget</h2>
              <p className="body-text text-muted-foreground mb-4">
                Uppdragsgivaren ansvarar för att uppdragsbeskrivningen är korrekt och tydlig. Frilansaren ansvarar för att uppdraget utförs fackmässigt och enligt överenskommelse.
              </p>
              <p className="body-text text-muted-foreground">
                Frilanshem tillhandahåller plattformen och matchningsfunktionen. Frilanshem ansvarar inte för frilansarens utförande, kvalitet, förseningar eller resultat, eller för tvister mellan parterna, annat än i den utsträckning Frilanshem enligt lag eller uttryckligt avtal själv ansvarar för.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">4c. Uppdragsgivare som är konsument</h2>
              <p className="body-text text-muted-foreground">
                Är uppdragsgivaren privatperson gäller tvingande konsumentskyddande lagstiftning, till exempel konsumenttjänstlagen, i förhållandet mellan konsumenten och frilansaren. Reklamation av fel i utfört arbete, avbokning och liknande riktas till frilansaren. Ingenting i dessa villkor inskränker konsumentens rättigheter enligt tvingande lag. För företagskunder gäller det som parterna avtalat.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">5. Avgifter</h2>
              <p className="body-text text-muted-foreground mb-4">
                Frilanshem är kostnadsfritt för uppdragsgivare. Frilansare betalar en prenumeration (Standard, Pro eller Premium) för åtkomst till uppdrag via plattformen. Aktuella priser och vad som ingår i respektive nivå visas på hemsidan.
              </p>
              <p className="body-text text-muted-foreground">
                Frilanshem är momsregistrerat i Sverige. Priser anges inklusive moms (25 %) där moms är tillämplig; momsspecifikation framgår av faktura/kvitto. Frilanshem förbehåller sig rätten att ändra prenumerationspriser och prisstruktur med framtida verkan. Befintliga prenumerationer fortsätter på sina villkor till nästa förnyelse.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">6. Betalning</h2>
              <p className="body-text text-muted-foreground mb-4">
                Prenumerationsbetalningar hanteras via vår betalleverantör Stripe. Genom att teckna en prenumeration godkänner du Stripes villkor för betalningshantering.
              </p>
              <p className="body-text text-muted-foreground mb-4">
                Ersättning för utfört uppdrag avtalas och betalas direkt mellan uppdragsgivare och frilansare. Frilansaren (eller dennes faktureringslösning) fakturerar uppdragsgivaren, normalt efter att uppdraget är slutfört och godkänt. Uppdragsgivaren ansvarar för att betala fakturan. Frilanshem är inte part i denna betalning, hanterar inte klientmedel och är inte betalningsgarant. Vid utebliven betalning hanteras detta mellan parterna.
              </p>
              <p className="body-text text-muted-foreground">
                Frilansaren ansvarar för att ha en korrekt skatte- och faktureringslösning innan uppdrag tas – antingen F-skatt eller ett separat egenanställningsföretag. Vid egenanställning sker fakturering, skatt och arbetsgivaravgifter genom det företaget. Frilanshem betalar inte lön, skatt, arbetsgivaravgifter eller socialförsäkring för frilansare.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">6a. Ångerrätt och uppsägning av prenumeration</h2>
              <p className="body-text text-muted-foreground mb-4">
                Om du tecknar prenumeration som konsument har du enligt lagen (2005:59) om distansavtal och avtal utanför affärslokaler 14 dagars ångerrätt från den dag avtalet ingicks. Genom att påbörja prenumerationen samtycker du till att tjänsten levereras omedelbart. Utnyttjar du ångerrätten inom 14 dagar har Frilanshem rätt att behålla ett belopp som motsvarar den del av tjänsten som redan har tillhandahållits.
              </p>
              <p className="body-text text-muted-foreground mb-4">
                Ångerrätten utövas genom att kontakta <a href="mailto:support@frilanshem.se" className="text-primary hover:underline">support@frilanshem.se</a> med ett tydligt meddelande om att du vill frånträda avtalet. Vid provperiod debiteras ingen avgift om prenumerationen sägs upp innan provperioden löper ut.
              </p>
              <p className="body-text text-muted-foreground">
                Prenumerationen kan när som helst sägas upp i kontot och upphör då vid slutet av innevarande betalperiod. Ångerrätten gäller inte för frilansare som tecknar prenumeration i egenskap av näringsidkare.
              </p>
            </section>


            <section>
              <h2 className="heading-3 mb-4">7. Immateriella rättigheter</h2>
              <p className="body-text text-muted-foreground">
                Allt innehåll på webbplatsen, inklusive texter, logotyper, grafik och design, tillhör Frilanshem eller dess licensgivare och får inte användas utan skriftligt tillstånd.
              </p>
              <p className="body-text text-muted-foreground mt-4">
                Frilanshem gör inget anspråk på resultatet av ett uppdrag. Uppdragsgivare och frilansare reglerar själva rättigheter till uppdragsresultatet, till exempel upphovsrätt, nyttjanderätt, källkod, bilder, text, design, varumärken och annat material.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">8. Ansvarsbegränsning</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem strävar efter att plattformen ska vara tillgänglig och fungera väl men kan inte garantera avbrottsfri drift. Frilanshem ansvarar inte för indirekta skador, följdskador eller utebliven vinst, utom vid uppsåt eller grov vårdslöshet. Begränsningarna gäller inte i den utsträckning de strider mot tvingande lag.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">9. Avstängning och uppsägning</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem har rätt att när som helst stänga av eller avsluta användares tillgång till tjänsten vid misstanke om missbruk, lagbrott eller brott mot dessa villkor.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">10. Personuppgifter (GDPR)</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem behandlar personuppgifter i enlighet med gällande dataskyddslagstiftning (GDPR).
                Mer information finns i Frilanshems Integritetspolicy.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">11. Cookies</h2>
              <p className="body-text text-muted-foreground">
                Webbplatsen använder cookies. Genom att använda webbplatsen samtycker användaren till användning av cookies enligt Frilanshems Cookiepolicy.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">12. Ändringar av villkoren</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem förbehåller sig rätten att när som helst ändra dessa villkor. Den senaste versionen finns alltid publicerad på webbplatsen.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">13. Tillämplig lag och tvist</h2>
              <p className="body-text text-muted-foreground">
                Svensk lag ska tillämpas på dessa villkor.
                Tvister ska i första hand lösas genom dialog och i andra hand avgöras av svensk allmän domstol.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">14. Kontakt</h2>
              <p className="body-text text-muted-foreground mb-2">
                Frågor om dessa villkor kan skickas till:
              </p>
              <ul className="space-y-1 text-muted-foreground body-text">
                <li>
                  <a href="mailto:support@frilanshem.se" className="text-primary hover:underline">
                    support@frilanshem.se
                  </a>
                </li>
                <li>Frilanshem, enskild firma</li>
                <li>Innehavare: Theo Åke Erik Kjellström</li>
                <li>Vilkmansgatan 40, 549 66 Skövde, Sverige</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
    </PageTransition>
  );
};

export default Terms;
