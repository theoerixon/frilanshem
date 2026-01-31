import { Mail, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import TypewriterText from "./TypewriterText";

interface ContactProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const Contact = ({ onRequestFreelancer, onFreelancerSignup }: ContactProps) => {
  return (
    <section id="kontakt" className="section-padding bg-background/70 backdrop-blur-md">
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
              <TypewriterText 
                text="Hur kan vi hjälpa dig?" 
                delay={0.3}
                characterDelay={0.04}
              />
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.a 
              href="mailto:ekonomi@frilanshem.se"
              className="group bg-secondary/50 hover:bg-secondary rounded-2xl p-8 transition-colors text-center"
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
              whileHover={{ 
                y: -8, 
                scale: 1.02,
                boxShadow: "0 20px 40px -15px rgba(0,0,0,0.15)"
              }}
            >
              <motion.div
                initial={{ scale: 1 }}
                whileHover={{ scale: 1.1, rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.4 }}
              >
                <Mail className="w-8 h-8 mb-4 text-muted-foreground group-hover:text-foreground transition-colors mx-auto" strokeWidth={1.5} />
              </motion.div>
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
              className="group bg-secondary/50 hover:bg-secondary rounded-2xl p-8 transition-colors text-center"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
              whileHover={{ 
                y: -8, 
                scale: 1.02,
                boxShadow: "0 20px 40px -15px rgba(0,0,0,0.15)"
              }}
            >
              <motion.div
                initial={{ scale: 1 }}
                whileHover={{ scale: 1.1, rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.4 }}
              >
                <Mail className="w-8 h-8 mb-4 text-muted-foreground group-hover:text-foreground transition-colors mx-auto" strokeWidth={1.5} />
              </motion.div>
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
            className="mt-8 p-5 bg-secondary/30 rounded-2xl text-center max-w-md mx-auto"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <motion.div
              animate={{ 
                y: [0, -3, 0],
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              <MessageCircle className="w-6 h-6 mx-auto mb-2 text-muted-foreground" strokeWidth={1.5} />
            </motion.div>
            <p className="font-medium mb-1">Kundservice</p>
            <p className="text-sm text-muted-foreground">
              Måndag–fredag, 09:00–17:00
            </p>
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
              <motion.button 
                onClick={onRequestFreelancer}
                className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium bg-white text-black rounded-full transition-all"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                Ansök om frilansare
              </motion.button>
              <motion.button 
                onClick={onFreelancerSignup}
                className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium border-2 border-white/30 text-foreground rounded-full transition-all"
                whileHover={{ scale: 1.03, y: -2, backgroundColor: "rgba(255,255,255,1)", color: "#000" }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                Bli frilansare
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
