import { Mail, MessageCircle, Phone } from "lucide-react";
import { motion } from "framer-motion";

interface ContactProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const Contact = ({ onRequestFreelancer, onFreelancerSignup }: ContactProps) => {
  return (
    <section id="kontakt" className="section-padding">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Kontakt
            </span>
            <h2 className="heading-lg mt-4">
              Hur kan vi hjälpa dig?
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.a 
              href="mailto:ekonomi@frilanshem.se"
              className="group bg-secondary/50 hover:bg-secondary rounded-2xl p-8 transition-colors hover-lift text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5 }}
            >
              <Mail className="w-8 h-8 mb-4 text-muted-foreground group-hover:text-foreground transition-colors mx-auto" strokeWidth={1.5} />
              <h3 className="text-xl font-semibold mb-2">Faktura & Betalning</h3>
              <p className="text-muted-foreground mb-4">
                Skriv till oss så återkommer vi inom 24 timmar.
              </p>
              <span className="text-foreground font-medium">
                ekonomi@frilanshem.se
              </span>
            </motion.a>

            <motion.a 
              href="mailto:support@frilanshem.se"
              className="group bg-secondary/50 hover:bg-secondary rounded-2xl p-8 transition-colors hover-lift text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Mail className="w-8 h-8 mb-4 text-muted-foreground group-hover:text-foreground transition-colors mx-auto" strokeWidth={1.5} />
              <h3 className="text-xl font-semibold mb-2">Support</h3>
              <p className="text-muted-foreground mb-4">
                Skriv till oss så återkommer vi inom 24 timmar.
              </p>
              <span className="text-foreground font-medium">
                support@frilanshem.se
              </span>
            </motion.a>
          </div>

          <motion.div 
            className="mt-8 grid md:grid-cols-2 gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="p-5 bg-secondary/30 rounded-2xl text-center">
              <Phone className="w-6 h-6 mx-auto mb-2 text-muted-foreground" strokeWidth={1.5} />
              <p className="font-medium mb-1">Ring oss</p>
              <a href="tel:+46101234567" className="text-primary hover:underline">
                010-123 45 67
              </a>
            </div>
            <div className="p-5 bg-secondary/30 rounded-2xl text-center">
              <MessageCircle className="w-6 h-6 mx-auto mb-2 text-muted-foreground" strokeWidth={1.5} />
              <p className="font-medium mb-1">Kundservice</p>
              <p className="text-sm text-muted-foreground">
                Måndag–fredag, 09:00–17:00
              </p>
            </div>
          </motion.div>

          <motion.div 
            className="mt-12 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <p className="text-muted-foreground">
              Vill du ansöka om en frilansare eller gå med som frilansare?
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
              <button 
                onClick={onRequestFreelancer}
                className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
              >
                Ansök om frilansare
              </button>
              <button 
                onClick={onFreelancerSignup}
                className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium border-2 border-primary rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Bli frilansare
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
