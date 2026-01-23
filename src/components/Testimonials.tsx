import { Star } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  {
    name: "Anna Lindström",
    role: "VD, Kreativa Byrån",
    type: "Kund",
    content: "Frilanshem hjälpte oss hitta en fantastisk UX-designer på rekordtid. Processen var smidig och resultatet överträffade våra förväntningar.",
    rating: 5,
    initials: "AL",
  },
  {
    name: "Erik Johansson",
    role: "Frilansande utvecklare",
    type: "Frilansare",
    content: "Som frilansare har Frilanshem gett mig tillgång till spännande projekt och seriösa kunder. Deras matchning är verkligen träffsäker.",
    rating: 5,
    initials: "EJ",
  },
  {
    name: "Maria Bergqvist",
    role: "Projektledare, TechStart AB",
    type: "Kund",
    content: "Vi har anlitat frilansare genom Frilanshem vid flera tillfällen. Kvaliteten är alltid hög och supporten är exemplarisk.",
    rating: 5,
    initials: "MB",
  },
  {
    name: "Johan Andersson",
    role: "Frilansande grafisk designer",
    type: "Frilansare",
    content: "Äntligen en plattform som värdesätter kvalitet framför kvantitet. Jag känner mig trygg med att alla uppdrag är seriösa.",
    rating: 5,
    initials: "JA",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95, rotateX: 10 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  },
};

const Testimonials = () => {
  return (
    <section className="section-padding bg-accent/30">
      <div className="container-custom">
        <motion.div 
          className="text-center max-w-2xl mx-auto mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Omdömen
          </span>
          <h2 className="heading-lg mt-4">
            Vad våra kunder och frilansare säger
          </h2>
          <p className="body-md mt-4 text-muted-foreground">
            Läs vad andra har upplevt med Frilanshem
          </p>
        </motion.div>

        <motion.div 
          className="grid md:grid-cols-2 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-background p-8 rounded-2xl border border-border/50 hover-lift transition-all duration-300"
              whileHover={{ 
                y: -5, 
                boxShadow: "0 20px 40px -15px rgba(212,164,24,0.15)",
                borderColor: "hsl(43 74% 49% / 0.3)"
              }}
              style={{ perspective: "1000px" }}
            >
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-gold text-gold" />
                ))}
              </div>
              
              <p className="body-md text-foreground/90 mb-6">
                "{testimonial.content}"
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center">
                    <span className="text-sm font-semibold text-gold">{testimonial.initials}</span>
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-medium px-3 py-1 rounded-full bg-gold/10 text-gold border border-gold/20">
                  {testimonial.type}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
