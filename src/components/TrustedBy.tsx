import { motion } from "framer-motion";

const companies = [
  { name: "TechStart AB" },
  { name: "Kreativa Byrån" },
  { name: "Digital Innovation" },
  { name: "Konsultgruppen" },
  { name: "MediaHouse" },
];

const TrustedBy = () => {
  return (
    <section className="py-12 bg-muted/30 border-y border-border/30">
      <div className="container-custom">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-sm text-muted-foreground uppercase tracking-wider mb-8">
            Företag som använder Frilanshem
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            {companies.map((company, index) => (
              <motion.div
                key={company.name}
                className="flex items-center justify-center"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <span className="text-lg md:text-xl font-semibold text-muted-foreground/60 hover:text-muted-foreground transition-colors">
                  {company.name}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TrustedBy;
