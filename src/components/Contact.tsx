import { Mail, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import TypewriterText from "./TypewriterText";
import TextFluxUnveil from "./TextFluxUnveil";

interface ContactProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const Contact = ({ onRequestFreelancer, onFreelancerSignup }: ContactProps) => {
  return (
    <section id="kontakt" className="section-padding bg-[#050505]/90 backdrop-blur-xl border-t border-white/5">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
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
              className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-8 transition-all text-center"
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
              className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-8 transition-all text-center"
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
            className="mt-8 p-5 bg-white/5 border border-white/10 rounded-2xl text-center max-w-md mx-auto"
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

          <div className="mt-16 md:mt-20 text-center max-w-3xl mx-auto">
            <TextFluxUnveil 
              text="Vill du ansöka om en frilansare eller gå med som frilansare?"
              className="text-xl md:text-2xl lg:text-3xl text-white leading-relaxed font-medium tracking-tight"
              fullRevealDistance={400}
              initialOpacity={0.03}
              fadeDuration={0.5}
              as="p"
            />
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
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
