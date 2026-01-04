import { motion } from "framer-motion";
import logo from "@/assets/logo.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-16">
      <div className="container-custom">
        <motion.div 
          className="grid md:grid-cols-4 gap-12 md:gap-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="md:col-span-1">
            <a href="#" className="flex items-center gap-3">
              <img src={logo} alt="Frilanshem" className="h-10 w-10 object-contain invert" />
              <span className="text-xl font-semibold">Frilanshem</span>
            </a>
            <p className="text-sm opacity-60 mt-4 max-w-xs">
              Vi kopplar ihop talang med möjligheter. Enklare frilansning för alla.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Navigation</h4>
            <ul className="space-y-3 text-sm opacity-70">
              <li><a href="#hur-det-fungerar" className="hover:opacity-100 transition-opacity">Hur det fungerar</a></li>
              <li><a href="#for-foretag" className="hover:opacity-100 transition-opacity">För företag</a></li>
              <li><a href="#for-frilansare" className="hover:opacity-100 transition-opacity">För frilansare</a></li>
              <li><a href="#om-oss" className="hover:opacity-100 transition-opacity">Om oss</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-3 text-sm opacity-70">
              <li><a href="#faq" className="hover:opacity-100 transition-opacity">FAQ</a></li>
              <li><a href="#kontakt" className="hover:opacity-100 transition-opacity">Kontakt</a></li>
              <li><a href="#" className="hover:opacity-100 transition-opacity">Villkor</a></li>
              <li><a href="#" className="hover:opacity-100 transition-opacity">Integritetspolicy</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Kontakt</h4>
            <ul className="space-y-3 text-sm opacity-70">
              <li>theoerixon@frilanshem.se</li>
              <li>jonasenglund@frilanshem.se</li>
              <li>Skövde, Sverige</li>
            </ul>
          </div>
        </motion.div>

        <motion.div 
          className="border-t border-primary-foreground/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <p className="text-sm opacity-60">
            © {new Date().getFullYear()} Frilanshem. Alla rättigheter förbehållna.
          </p>
          <div className="flex gap-6 text-sm opacity-60">
            <a href="#" className="hover:opacity-100 transition-opacity">LinkedIn</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Instagram</a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
