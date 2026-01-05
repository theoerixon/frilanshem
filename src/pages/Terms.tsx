import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container-custom py-12 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Tillbaka till startsidan
          </Link>

          <h1 className="heading-1 mb-4">Allmänna villkor för Frilanshem</h1>
          <p className="text-muted-foreground mb-12">Senast uppdaterad: 2026-01-05</p>

          <div className="prose prose-lg max-w-none space-y-10">
            <section>
              <h2 className="heading-3 mb-4">1. Om tjänsten</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem tillhandahåller en digital plattform vars syfte är att förmedla kontakt mellan uppdragsgivare (företag eller privatpersoner) och frilansare. Frilanshem är inte part i det avtal som ingås mellan uppdragsgivare och frilansare, om inget annat uttryckligen anges skriftligen.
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
              <h2 className="heading-3 mb-4">4. Uppdrag och ansvar</h2>
              <p className="body-text text-muted-foreground mb-4">
                Uppdragsgivaren ansvarar för att uppdragsbeskrivningen är korrekt och tydlig.
                Frilansaren ansvarar för att uppdraget utförs fackmannamässigt och enligt överenskommelse.
              </p>
              <p className="body-text text-muted-foreground mb-2">Frilanshem ansvarar inte för:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Utförandet av uppdrag</li>
                <li>Kvaliteten på levererat arbete</li>
                <li>Eventuella tvister mellan parterna</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">5. Avgifter</h2>
              <p className="body-text text-muted-foreground mb-4">
                Frilanshem tar ut en förmedlingsavgift om 10 % av uppdragets totala värde.
                Avgiften avser tillhandahållandet av plattformen och förmedling av kontakt mellan uppdragsgivare och frilansare.
              </p>
              <p className="body-text text-muted-foreground">
                Samtliga avgifter anges exklusive moms om inget annat uttryckligen anges.
                Frilanshem förbehåller sig rätten att ändra avgiftsstrukturen med framtida verkan.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">6. Betalning</h2>
              <p className="body-text text-muted-foreground mb-4">
                Betalning sker enligt överenskommelse mellan uppdragsgivare och frilansare.
              </p>
              <p className="body-text text-muted-foreground mb-2">
                I de fall tjänsten Frilans Finans används ansvarar Frilans Finans för:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Fakturering</li>
                <li>Skatter och sociala avgifter</li>
                <li>Försäkringar enligt deras villkor</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Frilanshem hanterar inte klientmedel.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">7. Immateriella rättigheter</h2>
              <p className="body-text text-muted-foreground">
                Allt innehåll på webbplatsen, inklusive texter, logotyper, grafik och design, tillhör Frilanshem eller dess licensgivare och får inte användas utan skriftligt tillstånd.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">8. Ansvarsbegränsning</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem ansvarar inte för indirekta skador, följdskador eller utebliven vinst.
                Tjänsten tillhandahålls i befintligt skick utan garantier av något slag.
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
                  <a href="mailto:theoerixon@frilanshem.se" className="text-primary hover:underline">
                    theoerixon@frilanshem.se
                  </a>
                </li>
                <li>
                  <a href="mailto:jonasenglund@frilanshem.se" className="text-primary hover:underline">
                    jonasenglund@frilanshem.se
                  </a>
                </li>
              </ul>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Terms;
