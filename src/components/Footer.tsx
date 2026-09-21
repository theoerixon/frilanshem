import { motion } from "framer-motion";
import { Linkedin, Instagram, Facebook } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const Footer = () => {
  return (
    <footer className="bg-background text-foreground py-16 border-t border-border">
      <div className="container-custom">
        <motion.div 
          className="grid md:grid-cols-4 gap-12 md:gap-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
              <img src={logo} alt="Frilanshem – hitta kvalitetsgranskade frilansare i Sverige" className="h-10 w-10 object-contain" width={40} height={40} loading="lazy" />
              <span className="text-xl font-semibold text-foreground">Frilanshem</span>
            </Link>
            <p className="text-sm text-muted-foreground font-medium mt-4 max-w-xs leading-relaxed">
              Vi kopplar ihop talang med möjligheter. Enklare frilansning för alla.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-foreground">Utforska</h4>
            <ul className="space-y-3 text-sm text-muted-foreground font-medium">
              <li><Link to="/#hur-det-fungerar" className="hover:text-foreground transition-colors duration-200">Hur det fungerar</Link></li>
              <li><Link to="/#faq" className="hover:text-foreground transition-colors duration-200">Vanliga frågor</Link></li>
              <li><Link to="/for-frilansare" className="hover:text-foreground transition-colors duration-200">För frilansare</Link></li>
              <li><Link to="/om-oss" className="hover:text-foreground transition-colors duration-200">Om oss</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-foreground">Juridiskt</h4>
            <ul className="space-y-3 text-sm text-muted-foreground font-medium">
              <li><Link to="/foretagsinformation" className="hover:text-foreground transition-colors duration-200">Företagsinformation</Link></li>
              <li><Link to="/villkor" className="hover:text-foreground transition-colors duration-200">Användarvillkor</Link></li>
              <li><Link to="/integritetspolicy" className="hover:text-foreground transition-colors duration-200">Integritetspolicy</Link></li>
              <li><Link to="/cookiepolicy" className="hover:text-foreground transition-colors duration-200">Cookiepolicy</Link></li>
              <li><Link to="/gdpr" className="hover:text-foreground transition-colors duration-200">GDPR</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-foreground">Kontakt</h4>
            <ul className="space-y-3 text-sm text-muted-foreground font-medium">
              <li><a href="mailto:support@frilanshem.se" className="hover:text-foreground transition-colors duration-200">support@frilanshem.se</a></li>
            </ul>
          </div>
        </motion.div>

        <motion.div 
          className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <p className="text-sm text-muted-foreground font-medium">
            © {new Date().getFullYear()} Frilanshem. Alla rättigheter förbehållna.
          </p>
          <div className="flex gap-4">
            <a 
              href="https://www.facebook.com/share/1BwHEXjcRD/?mibextid=wwXIfr" 
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              aria-label="Facebook"
            >
              <Facebook className="h-5 w-5" />
            </a>
            <a 
              href="https://www.linkedin.com/company/frilanshem/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-5 w-5" />
            </a>
            <a 
              href="https://www.instagram.com/frilanshem.se?igsh=MWM2czJieGdnNnYxbA==" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              aria-label="Instagram"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a 
              href="https://www.tiktok.com/@frilanshem?_r=1&_t=ZN-92ny1vCEHQM" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              aria-label="TikTok"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
