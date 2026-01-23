import { motion } from "framer-motion";

const About = () => {
  return (
    <section id="om-oss" className="section-padding">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto text-center">
          <motion.h2 
            className="heading-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            Frilanshem – Din väg till rätt frilansare
          </motion.h2>
          <motion.div 
            className="body-md mt-6 space-y-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <p>
              Vi är dedikerade till att göra det så smidigt som möjligt för dig att hitta den perfekta frilansaren – oavsett uppdragets omfattning eller karaktär. Istället för att du själv behöver investera tid i att söka, jämföra och kontakta kandidater, hanterar vi hela processen åt dig och matchar dig direkt med rätt expert.
            </p>
            <p>
              Vår idé är enkel men kraftfull: att samla högkvalificerad kompetens på en och samma plattform och erbjuda en trygg, snabb och effektiv väg till den hjälp du behöver. Oavsett om det gäller ett kortare projekt eller ett mer omfattande uppdrag, säkerställer vi att du får tillgång till skickliga och pålitliga frilansare som levererar resultat av högsta kvalitet.
            </p>
            <p>
              Vi står för enkelhet, transparens och excellens – och vårt mål är att göra din vardag lite enklare och mer produktiv.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-3 gap-8 mt-16">
            {[
              { value: "150+", label: "Frilansare" },
              { value: "500+", label: "Avslutade projekt" },
              { value: "99%", label: "Nöjda kunder" },
            ].map((stat, index) => (
              <motion.div 
                key={stat.label}
                className="text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
              >
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gold via-gold-light to-gold bg-clip-text text-transparent">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-2">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
