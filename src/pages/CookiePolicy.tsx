import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";

const CookiePolicy = () => {
  return (
    <PageTransition>
      <SEO
        title="Cookiepolicy"
        description="Information om hur Frilanshem använder cookies, vilka typer av cookies vi sätter och hur du kan hantera dina cookie-inställningar."
        canonical="/cookiepolicy"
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

          <h1 className="heading-1 mb-4">Cookiepolicy</h1>
          <p className="text-muted-foreground mb-12">Senast uppdaterad: 2026-10-02</p>

          <div className="prose prose-lg max-w-none space-y-10">
            <section>
              <h2 className="heading-3 mb-4">1. Vad är cookies?</h2>
              <p className="body-text text-muted-foreground">
                Cookies är små textfiler som lagras på din enhet (dator, surfplatta eller mobiltelefon) när du besöker en webbplats. Cookies används för att webbplatsen ska fungera korrekt, för att förbättra användarupplevelsen och för att samla in statistik om hur webbplatsen används.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">2. Hur vi använder cookies</h2>
              <p className="body-text text-muted-foreground mb-4">
                Frilanshem använder cookies för följande ändamål:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Nödvändiga cookies:</strong> Dessa är nödvändiga för att webbplatsen ska fungera och kan inte stängas av. De sätts vanligtvis som svar på åtgärder du utför, som att logga in eller fylla i formulär.</li>
                <li><strong>Funktionella cookies:</strong> Dessa gör det möjligt för oss att komma ihåg dina val och inställningar för att ge dig en bättre och mer personlig upplevelse.</li>
                <li><strong>Analyscookies:</strong> Dessa hjälper oss att förstå hur besökare använder vår webbplats genom att samla in anonym statistik.</li>
                <li><strong>Marknadsföringscookies:</strong> Dessa kan användas för att visa relevanta annonser och mäta effektiviteten av marknadsföringskampanjer.</li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">3. Typer av cookies vi använder</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Sessionscookies</h3>
                  <p className="body-text text-muted-foreground">
                    Temporära cookies som raderas när du stänger din webbläsare. De används för att hålla dig inloggad under ditt besök.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Permanenta cookies</h3>
                  <p className="body-text text-muted-foreground">
                    Cookies som sparas på din enhet under en längre tid. De används för att komma ihåg dina preferenser vid återkommande besök.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Tredjepartscookies</h3>
                  <p className="body-text text-muted-foreground">
                    Cookies som sätts av andra tjänster som vi använder, till exempel analysverktyg eller sociala medier-plugins.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="heading-3 mb-4">4. Cookies från tredje part</h2>
              <p className="body-text text-muted-foreground mb-4">
                Frilanshem använder i dagsläget inga analys- eller marknadsföringscookies från tredje part. Vissa nödvändiga tjänster kan lagra data i din webbläsare för att fungera:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Inloggning:</strong> För att hålla dig inloggad på ditt konto</li>
                <li><strong>Stripe:</strong> För säker betalning och bedrägeriskydd vid prenumeration</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Om vi i framtiden inför analys- eller marknadsföringsverktyg aktiveras de endast efter ditt samtycke, och denna policy uppdateras.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">5. Hantera dina cookie-inställningar</h2>
              <p className="body-text text-muted-foreground mb-4">
                Du kan hantera och radera cookies på flera sätt:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><strong>Webbläsarinställningar:</strong> De flesta webbläsare låter dig blockera eller radera cookies via inställningarna.</li>
                <li><strong>Cookie-banner:</strong> Vid ditt första besök på vår webbplats kan du välja vilka typer av cookies du accepterar.</li>
              </ul>
              <p className="body-text text-muted-foreground mt-4">
                Observera att om du blockerar vissa cookies kan det påverka webbplatsens funktionalitet.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">6. Så hanterar du cookies i din webbläsare</h2>
              <p className="body-text text-muted-foreground mb-4">
                Här är länkar till instruktioner för de vanligaste webbläsarna:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground body-text">
                <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Chrome</a></li>
                <li><a href="https://support.mozilla.org/sv/kb/aktivera-och-inaktivera-kakor" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Mozilla Firefox</a></li>
                <li><a href="https://support.apple.com/sv-se/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Safari</a></li>
                <li><a href="https://support.microsoft.com/sv-se/microsoft-edge/ta-bort-cookies-i-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Microsoft Edge</a></li>
              </ul>
            </section>

            <section>
              <h2 className="heading-3 mb-4">7. Ändringar i policyn</h2>
              <p className="body-text text-muted-foreground">
                Vi kan uppdatera denna cookiepolicy från tid till annan. Den senaste versionen publiceras alltid på vår webbplats med angivet uppdateringsdatum.
              </p>
            </section>

            <section>
              <h2 className="heading-3 mb-4">8. Kontakt</h2>
              <p className="body-text text-muted-foreground mb-2">
                Vid frågor om vår användning av cookies, kontakta oss:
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

export default CookiePolicy;
