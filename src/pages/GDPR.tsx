import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";

const GDPR = () => {
  return (
    <PageTransition>
      <SEO
        title="GDPR – Dataskyddsförordningen"
        description="Frilanshems efterlevnad av GDPR. Läs om dina rättigheter, hur vi skyddar personuppgifter och hur du utövar dina dataskyddsrättigheter."
        canonical="/gdpr"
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

          <h1 className="heading-1 mb-4">GDPR – Dataskyddsförordningen</h1>
          <p className="text-muted-foreground mb-12">Senast uppdaterad: 2026-10-06</p>

          <div className="prose prose-lg max-w-none space-y-10">
            <section>
              <h2 className="heading-3 mb-4">1. Inledning</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem värnar om din integritet och är engagerade i att skydda dina personuppgifter. Denna sida beskriver hur vi efterlever EU:s dataskyddsförordning (GDPR) och vilka rättigheter du har som registrerad. Vi behandlar alla personuppgifter i enlighet med GDPR (EU) 2016/679 samt kompletterande svensk lagstiftning.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">2. Personuppgiftsansvarig</h2>
              <p className="body-text text-muted-foreground mb-4">
                Personuppgiftsansvarig för behandlingen av dina personuppgifter är:
              </p>
              <ul className="space-y-1 text-muted-foreground body-text">
                <li>Frilanshem, enskild firma</li>
                <li>Innehavare: Theo Åke Erik Kjellström</li>
                <li>Vilkmansgatan 40, 549 66 Skövde, Sverige</li>
                <li>
                  <a href="mailto:support@frilanshem.se" className="text-primary hover:underline">
                    support@frilanshem.se
                  </a>
                </li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Theo Åke Erik Kjellström är personligen ansvarig för efterlevnad av GDPR, integritetspolicy, användarvillkor och cookiepolicy hos Frilanshem.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">3. Vilka uppgifter vi samlar in</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi samlar in och behandlar följande kategorier av personuppgifter:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Kontaktuppgifter:</strong> Namn, e-postadress, telefonnummer</li>
                <li><strong>Företagsinformation:</strong> Företagsnamn, organisationsnummer</li>
                <li><strong>Profilinformation:</strong> Beskrivning, kompetenser, portfölj</li>
                <li><strong>Kommunikation:</strong> Meddelanden i vår chattfunktion</li>
                <li><strong>Tekniska uppgifter:</strong> IP-adress, webbläsarinformation, cookies</li>
                <li><strong>Avtalsuppgifter:</strong> Signaturer, prisöverenskommelser</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">4. Rättslig grund för behandling</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi behandlar dina personuppgifter baserat på följande rättsliga grunder enligt GDPR artikel 6:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Avtal (Art. 6.1.b):</strong> För att fullgöra vårt avtal med dig som användare</li>
                <li><strong>Samtycke (Art. 6.1.a):</strong> För marknadsföring och nyhetsbrev</li>
                <li><strong>Berättigat intresse (Art. 6.1.f):</strong> För att förbättra våra tjänster och säkerhet</li>
                <li><strong>Rättslig förpliktelse (Art. 6.1.c):</strong> För att uppfylla bokförings- och skattelagstiftning</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">5. Dina rättigheter enligt GDPR</h2>
              <p className="body-text text-muted-foreground mb-4">
                Som registrerad har du följande rättigheter:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Rätt till tillgång (Art. 15):</strong> Du har rätt att begära ut en kopia av dina personuppgifter</li>
                <li><strong>Rätt till rättelse (Art. 16):</strong> Du kan begära att felaktiga uppgifter korrigeras</li>
                <li><strong>Rätt till radering (Art. 17):</strong> Du kan begära att dina uppgifter raderas ("rätten att bli bortglömd")</li>
                <li><strong>Rätt till begränsning (Art. 18):</strong> Du kan begära begränsad behandling av dina uppgifter</li>
                <li><strong>Rätt till dataportabilitet (Art. 20):</strong> Du kan få ut dina uppgifter i ett maskinläsbart format</li>
                <li><strong>Rätt att invända (Art. 21):</strong> Du kan invända mot behandling baserad på berättigat intresse</li>
                <li><strong>Rätt att återkalla samtycke:</strong> Du kan när som helst återkalla ett samtycke du gett</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                För att utöva dina rättigheter, kontakta oss på{" "}
                <a href="mailto:support@frilanshem.se" className="text-primary hover:underline">
                  support@frilanshem.se
                </a>
                . Vi svarar inom 30 dagar.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">6. Lagringstider</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi sparar dina personuppgifter endast så länge det är nödvändigt för ändamålet:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Kontouppgifter:</strong> Så länge kontot är aktivt plus 12 månader</li>
                <li><strong>Kommunikation:</strong> 24 månader efter senaste aktivitet</li>
                <li><strong>Bokföringsunderlag:</strong> 7 år enligt bokföringslagen</li>
                <li><strong>Loggar och tekniska data:</strong> 90 dagar</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">7. Delning av uppgifter</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi delar dina personuppgifter endast med:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Uppdragsgivare/frilansare:</strong> För att möjliggöra matchning och kommunikation</li>
                <li><strong>Tjänsteleverantörer:</strong> Lovable Cloud (hosting och databas), Stripe (prenumerationsbetalningar) och Lovable Emails/Resend (e-post), med personuppgiftsbiträdesavtal</li>
                <li><strong>Myndigheter:</strong> Om lag kräver det</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Vi säljer aldrig dina personuppgifter till tredje part.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">8. Tredjelandsöverföring</h2>
              <p className="body-text text-muted-foreground">
                Om personuppgifter överförs till länder utanför EU/EES säkerställer vi att lämpliga skyddsåtgärder finns på plats, såsom EU:s standardavtalsklausuler (SCCs) eller adekvat beslut av EU-kommissionen.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">9. Säkerhetsåtgärder</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi har implementerat tekniska och organisatoriska åtgärder för att skydda dina uppgifter:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Kryptering av data under överföring (TLS/SSL)</li>
                <li>Kryptering av känsliga data i vila</li>
                <li>Åtkomstbegränsningar och rollbaserad behörighet</li>
                <li>Regelbundna säkerhetsgranskningar</li>
                <li>Incident- och sårbarhetshantering</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">10. Cookies och spårning</h2>
              <p className="body-text text-muted-foreground">
                Vi använder endast nödvändiga cookies och inga analys- eller marknadsföringscookies. För detaljerad information om vilka cookies vi använder och hur du hanterar dem, se vår{" "}
                <Link to="/cookiepolicy" className="text-primary hover:underline">
                  Cookiepolicy
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">11. Klagomål till tillsynsmyndighet</h2>
              <p className="body-text text-muted-foreground">
                Om du anser att vi behandlar dina personuppgifter i strid med GDPR har du rätt att lämna klagomål till Integritetsskyddsmyndigheten (IMY):{" "}
                <a href="https://www.imy.se" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  www.imy.se
                </a>
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">12. Ändringar i denna policy</h2>
              <p className="body-text text-muted-foreground">
                Vi kan uppdatera denna GDPR-information vid behov. Väsentliga ändringar meddelas via e-post eller på webbplatsen. Den senaste versionen finns alltid publicerad här.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">13. Kontakt</h2>
              <p className="body-text text-muted-foreground mb-2">
                Har du frågor om GDPR eller vår behandling av personuppgifter? Kontakta oss:
              </p>
              <ul className="space-y-1 text-muted-foreground body-text">
                <li>
                  <a href="mailto:support@frilanshem.se" className="text-primary hover:underline">
                    support@frilanshem.se
                  </a>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">14. Relaterade dokument</h2>
              <p className="body-text text-muted-foreground mb-4">
                Se även våra andra policyer:
              </p>
              <ul className="space-y-2 text-muted-foreground body-text">
                <li>
                  <Link to="/integritetspolicy" className="text-primary hover:underline">
                    Integritetspolicy
                  </Link>
                </li>
                <li>
                  <Link to="/cookiepolicy" className="text-primary hover:underline">
                    Cookiepolicy
                  </Link>
                </li>
                <li>
                  <Link to="/villkor" className="text-primary hover:underline">
                    Allmänna villkor
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
    </PageTransition>
  );
};

export default GDPR;
