import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";

const PrivacyPolicy = () => {
  return (
    <PageTransition>
      <SEO
        title="Integritetspolicy"
        description="Så hanterar Frilanshem dina personuppgifter enligt GDPR. Läs om vilka uppgifter vi samlar in, varför, och dina rättigheter som registrerad."
        canonical="/integritetspolicy"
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

          <h1 className="heading-1 mb-4">Integritetspolicy</h1>
          <p className="text-muted-foreground mb-12">Senast uppdaterad: 2026-10-06</p>

          <div className="prose prose-lg max-w-none space-y-10">
            <section>
              <h2 className="heading-3 mb-4">1. Introduktion</h2>
              <p className="body-text text-muted-foreground">
                Frilanshem värnar om din personliga integritet. Denna integritetspolicy förklarar hur vi samlar in, använder, lagrar och skyddar dina personuppgifter i enlighet med EU:s dataskyddsförordning (GDPR) och annan tillämplig dataskyddslagstiftning.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">2. Personuppgiftsansvarig</h2>
              <p className="body-text text-muted-foreground">
                Personuppgiftsansvarig är Frilanshem, enskild firma, innehavare Theo Åke Erik Kjellström, Vilkmansgatan 40, 549 66 Skövde, Sverige. Kontakt: <a href="mailto:support@frilanshem.se" className="text-primary hover:underline">support@frilanshem.se</a>.
              </p>
              <p className="body-text text-muted-foreground mt-4">
                Theo Åke Erik Kjellström är personligen ansvarig för efterlevnad av GDPR, integritetspolicy, användarvillkor och cookiepolicy hos Frilanshem.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">3. Vilka uppgifter vi samlar in</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi kan samla in följande typer av personuppgifter:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Kontaktuppgifter (namn, e-postadress, telefonnummer)</li>
                <li>Företagsinformation (företagsnamn, organisationsnummer)</li>
                <li>Profilinformation (kompetenser, erfarenheter, portfolio)</li>
                <li>Kommunikationsdata (meddelanden via plattformen)</li>
                <li>Tekniska uppgifter (IP-adress, webbläsartyp, enhetsinformation)</li>
                <li>Användningsdata (hur du interagerar med vår tjänst)</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">4. Hur vi samlar in uppgifter</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi samlar in personuppgifter på följande sätt:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Direkt från dig när du registrerar dig eller fyller i formulär</li>
                <li>Automatiskt via nödvändiga cookies och lokal lagring för inloggning</li>
                <li>Från vår betalleverantör Stripe i samband med prenumeration</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">5. Ändamål med behandlingen</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi behandlar dina personuppgifter för att:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Tillhandahålla och förbättra vår tjänst</li>
                <li>Förmedla kontakt mellan uppdragsgivare och frilansare</li>
                <li>Kommunicera med dig om tjänsten</li>
                <li>Skicka relevant information och uppdateringar</li>
                <li>Förhindra bedrägeri och säkerställa säkerhet</li>
                <li>Uppfylla rättsliga skyldigheter</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">6. Rättslig grund</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi behandlar dina personuppgifter baserat på följande rättsliga grunder:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Avtal:</strong> För att fullgöra vårt avtal med dig</li>
                <li><strong>Samtycke:</strong> När du har gett ditt uttryckliga samtycke</li>
                <li><strong>Berättigat intresse:</strong> För att förbättra och marknadsföra våra tjänster</li>
                <li><strong>Rättslig förpliktelse:</strong> För att uppfylla lagkrav</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">7. Lagring och säkerhet</h2>
              <p className="body-text text-muted-foreground">
                Vi lagrar dina personuppgifter så länge det är nödvändigt för ändamålet: kontouppgifter så länge kontot är aktivt plus 12 månader, kommunikation 24 månader efter senaste aktivitet, bokföringsunderlag 7 år enligt bokföringslagen och tekniska loggar 90 dagar. Vi använder tekniska och organisatoriska säkerhetsåtgärder för att skydda dina uppgifter mot obehörig åtkomst, förlust eller missbruk.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">8. Delning av uppgifter</h2>
              <p className="body-text text-muted-foreground mb-4">
                Vi kan dela dina uppgifter med:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li>Andra användare på plattformen (i enlighet med tjänstens funktion)</li>
                <li>Personuppgiftsbiträden: Lovable Cloud (hosting och databas), Stripe (betalning av prenumerationer) och Lovable Emails/Resend (utskick av e-post)</li>
                <li>Myndigheter om det krävs enligt lag</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Vi säljer aldrig dina personuppgifter till tredje part.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">9. Dina rättigheter</h2>
              <p className="body-text text-muted-foreground mb-4">
                Enligt GDPR har du följande rättigheter:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Rätt till tillgång:</strong> Begära information om vilka uppgifter vi har om dig</li>
                <li><strong>Rätt till rättelse:</strong> Begära korrigering av felaktiga uppgifter</li>
                <li><strong>Rätt till radering:</strong> Begära att dina uppgifter raderas</li>
                <li><strong>Rätt till begränsning:</strong> Begära begränsad behandling av dina uppgifter</li>
                <li><strong>Rätt till dataportabilitet:</strong> Få ut dina uppgifter i ett strukturerat format</li>
                <li><strong>Rätt att invända:</strong> Invända mot viss typ av behandling</li>
                <li><strong>Rätt att återkalla samtycke:</strong> Återkalla tidigare givet samtycke</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">10. Cookies</h2>
              <p className="body-text text-muted-foreground">
                Vi använder endast nödvändiga cookies för inloggning och betalning. Du kan hantera dina cookie-inställningar via din webbläsare. Mer information finns i vår Cookiepolicy.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">11. Ändringar i policyn</h2>
              <p className="body-text text-muted-foreground">
                Vi kan uppdatera denna integritetspolicy från tid till annan. Den senaste versionen publiceras alltid på vår webbplats med angivet uppdateringsdatum.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">12. Kontakt</h2>
              <p className="body-text text-muted-foreground mb-2">
                Vid frågor om vår behandling av personuppgifter eller för att utöva dina rättigheter, kontakta oss:
              </p>
              <ul className="space-y-1 text-muted-foreground body-text">
                <li>
                  <a href="mailto:support@frilanshem.se" className="text-primary hover:underline">
                    support@frilanshem.se
                  </a>
                </li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Du har även rätt att lämna klagomål till Integritetsskyddsmyndigheten (IMY) om du anser att vi behandlar dina personuppgifter i strid med GDPR.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
    </PageTransition>
  );
};

export default PrivacyPolicy;
