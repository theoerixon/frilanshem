import { motion } from "framer-motion";

const About = () => {
  return (
    <section id="om-oss" className="section-padding">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto text-center">
          <motion.span 
            className="text-sm font-medium text-muted-foreground uppercase tracking-wider"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            Om Frilanshem
          </motion.span>
          <motion.h2 
            className="heading-lg mt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Vi tror på kraften i frihet
          </motion.h2>
          <motion.p 
            className="body-md mt-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Frilanshem grundades med en enkel vision: att göra det enklare för företag att hitta rätt 
            kompetens och för frilansare att hitta meningsfulla uppdrag. Vi bygger bryggor mellan 
            talang och möjligheter.
          </motion.p>
          
          <div className="grid grid-cols-3 gap-8 mt-16">
            {[
              { value: "500+", label: "Frilansare" },
              { value: "2k+", label: "Avslutade projekt" },
              { value: "98%", label: "Nöjda kunder" },
            ].map((stat, index) => (
              <motion.div 
                key={stat.label}
                className="text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
              >
                <div className="text-4xl md:text-5xl font-bold">{stat.value}</div>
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
