import { Shield, Zap, Heart, Award } from "lucide-react";
import { motion } from "framer-motion";
import TypewriterText from "./TypewriterText";

const reasons = [
  {
    icon: Zap,
    title: "Snabb matchning",
    description:
      "Få förslag på kvalificerade frilansare inom 24 timmar. Vi matchar dig med rätt kompetens direkt – utan att du behöver leta själv.",
  },
  {
    icon: Shield,
    title: "Trygghet i varje steg",
    description:
      "Tydliga avtal, säker betalning och full transparens. Du betalar först när du är nöjd med resultatet.",
  },
  {
    icon: Award,
    title: "Kvalitetsgranskade frilansare",
    description:
      "Alla frilansare genomgår en noggrann verifiering. Vi säkerställer att du alltid får professionell hjälp.",
  },
  {
    icon: Heart,
    title: "Vinnare på båda sidor",
    description:
      "Vi skapar en win-win mellan kund och frilansare. Rättvisa villkor och ömsesidig respekt i varje uppdrag.",
  },
];

const WhyFrilanshem = () => {
  return (
    <section className="section-padding bg-[#050505]/[0.97] border-t border-white/5">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="heading-lg">
            <TypewriterText
              text="Varför välja Frilanshem?"
              delay={0.3}
              characterDelay={0.04}
            />
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-white leading-relaxed font-medium tracking-tight">
            Vi gör det enkelt, tryggt och professionellt att hitta rätt
            frilansare för ditt projekt.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {reasons.map((reason, index) => (
            <motion.div
              key={reason.title}
              className="relative bg-[#0a0a0a] rounded-2xl p-8 border border-white/10 hover:border-white/20 transition-all duration-500 group"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              {/* Subtle hover glow */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: "radial-gradient(ellipse at top, rgba(255,255,255,0.06) 0%, transparent 60%)",
                }}
              />

              <div className="relative flex gap-5">
                <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0 group-hover:bg-white/15 group-hover:border-white/30 transition-all duration-300"
                  style={{
                    boxShadow: "0 0 20px rgba(255,255,255,0.08)",
                  }}
                >
                  <reason.icon className="w-5 h-5 text-white" strokeWidth={1.5} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {reason.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-white/60">
                    {reason.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyFrilanshem;
