import { FileText, Users, Briefcase, CheckCircle, AlertCircle, Headphones } from "lucide-react";
import { useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";

const steps = [
  {
    icon: FileText,
    title: "Ansökan",
    description: "Beskriv ditt projekt via ett enkelt formulär – vad behöver du, när ska det utföras och vilken budget har du? Uppdraget blir synligt för frilansare och du notifieras när någon accepterar.",
    details: [
      "Fyll i vårt enkla formulär med information om ditt projekt",
      "Beskriv vad uppdraget gäller, önskad tidsram och budget",
      "Uppdraget publiceras och blir synligt för kvalificerade frilansare",
      "Du får notifikation via e-post när en frilansare accepterar uppdraget"
    ],
    iconColor: "text-blue-400",
    iconBg: "bg-blue-500/10",
  },
  {
    icon: Users,
    title: "Matchning",
    description: "Efter att frilansaren accepterat kan ni föra dialog via chatt eller telefon. Du godkänner eller nekar frilansaren – om båda godkänner uppstår ett bindande avtal.",
    details: [
      "Frilansaren accepterar ditt uppdrag och ni startar en dialog",
      "Kommunicera via chatt eller telefon för att diskutera detaljer",
      "Du kan godkänna eller neka frilansaren efter dialogen",
      "Om du nekar återställs uppdraget – frilansaren kan inte återta det",
      "När båda parter godkänner uppstår ett bindande avtal"
    ],
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/10",
  },
  {
    icon: Briefcase,
    title: "Utförande",
    description: "Samarbeta nära via chatt, möten eller telefon. Du har full kontroll över uppdragets status. Problem? Kontakta Frilanshems kundservice så hjälper vi omgående.",
    details: [
      "Nära samarbete via plattformens chatt, möten eller telefon",
      "Du har full insyn och kontroll över uppdragets status",
      "Frilansaren ger regelbundna uppdateringar om framsteg",
      "Vid problem eller om frilansaren inte återkopplar – kontakta kundservice",
      "Vi finns tillgängliga för att hjälpa och medla vid behov"
    ],
    iconColor: "text-amber-400",
    iconBg: "bg-amber-500/10",
    alert: {
      icon: Headphones,
      text: "Problem? Kontakta vår kundservice omgående – vi hjälper dig!"
    }
  },
  {
    icon: CheckCircle,
    title: "Leverans",
    description: "Frilansaren levererar enligt överenskommen tidplan. Du granskar och godkänner resultatet. Fakturering sker först efter slutfört och godkänt uppdrag – aldrig förskott.",
    details: [
      "Frilansaren levererar enligt överenskommen tidplan",
      "Du granskar och godkänner resultatet",
      "Fakturering får endast ske efter slutfört och godkänt uppdrag",
      "Du ska aldrig betala i förskott – kontakta kundservice om det begärs",
      "Vid avvikelser efter betalning – kontakta vår kundservice"
    ],
    iconColor: "text-emerald-400",
    iconBg: "bg-emerald-500/10",
    alert: {
      icon: AlertCircle,
      text: "Begärs förskottsbetalning? Kontakta kundservice direkt!"
    }
  },
];

// Blur reveal animation variants
const blurRevealVariants = {
  hidden: { 
    opacity: 0.3, 
    filter: "blur(8px)",
    scale: 0.98,
    y: 20
  },
  visible: { 
    opacity: 1, 
    filter: "blur(0px)",
    scale: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut" as const,
    }
  }
};

const detailVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
      ease: "easeOut" as const,
    }
  })
};

interface StepCardProps {
  step: typeof steps[0];
  index: number;
  isActive: boolean;
}

const StepCard = ({ step, index, isActive }: StepCardProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-20% 0px -20% 0px" });
  const IconComponent = step.icon;

  return (
    <motion.div
      ref={ref}
      className="relative pl-16 md:pl-24 pb-16 last:pb-0"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={blurRevealVariants}
    >
      {/* Timeline node */}
      <div className="absolute left-0 top-0 flex flex-col items-center">
        <motion.div
          className={`relative z-10 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
            isActive 
              ? "border-primary bg-primary/20 shadow-[0_0_20px_rgba(255,255,255,0.3)]" 
              : "border-border bg-background"
          }`}
          animate={isActive ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.5 }}
        >
          <span className={`text-lg font-bold transition-colors duration-500 ${
            isActive ? "text-primary" : "text-muted-foreground"
          }`}>
            {index + 1}
          </span>
          
          {/* Active glow ring */}
          {isActive && (
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-primary"
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
        </motion.div>
        
        {/* Connecting line */}
        {index < steps.length - 1 && (
          <div className="w-0.5 h-full bg-border absolute top-14 left-1/2 -translate-x-1/2">
            <motion.div
              className="w-full bg-gradient-to-b from-primary to-primary/50 origin-top"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: isActive ? 1 : 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{ height: "100%" }}
            />
          </div>
        )}
      </div>

      {/* Content card */}
      <motion.div 
        className={`bg-background/80 backdrop-blur-sm rounded-2xl p-6 md:p-8 border transition-all duration-500 ${
          isActive ? "border-primary/30 shadow-lg" : "border-border/50"
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${step.iconBg}`}>
            <IconComponent className={`w-6 h-6 ${step.iconColor}`} strokeWidth={1.5} />
          </div>
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Steg {index + 1}
            </span>
            <h3 className="text-xl md:text-2xl font-semibold">{step.title}</h3>
          </div>
        </div>

        {/* Description with blur reveal */}
        <motion.p 
          className="text-muted-foreground leading-relaxed mb-6"
          variants={blurRevealVariants}
        >
          {step.description}
        </motion.p>

        {/* Details list with staggered reveal */}
        <ul className="space-y-3">
          {step.details.map((detail, detailIndex) => (
            <motion.li
              key={detailIndex}
              custom={detailIndex}
              variants={detailVariants}
              className="flex items-start gap-3 text-sm text-muted-foreground"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : { scale: 0 }}
                transition={{ delay: detailIndex * 0.1 + 0.3, type: "spring", stiffness: 500 }}
              >
                <CheckCircle className={`w-4 h-4 ${step.iconColor} mt-0.5 flex-shrink-0`} />
              </motion.div>
              <span>{detail}</span>
            </motion.li>
          ))}
        </ul>

        {/* Alert box */}
        {step.alert && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3"
          >
            <step.alert.icon className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <span className="text-sm text-amber-500">{step.alert.text}</span>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

interface HowItWorksProps {
  onRequestFreelancer?: () => void;
}

const HowItWorks = ({ onRequestFreelancer }: HowItWorksProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Transform for progress bar (0 to 100%)
  const progressWidth = useTransform(scrollYProgress, [0.15, 0.85], ["0%", "100%"]);
  
  // Transform for active step calculation
  const activeStepValue = useTransform(scrollYProgress, [0.15, 0.85], [0, 4]);

  return (
    <section 
      ref={containerRef}
      id="hur-det-fungerar" 
      className="section-padding bg-black/60 backdrop-blur-sm relative overflow-hidden"
    >
      <div className="container-custom">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.span
            className="text-sm font-medium text-muted-foreground uppercase tracking-wider"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Så fungerar Frilanshem
          </motion.span>
          <motion.h2 
            className="heading-lg mt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Från ansökan till leverans
          </motion.h2>
          <motion.p 
            className="body-md mt-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            En enkel och trygg process där du alltid har kontroll. Avtal sker direkt mellan dig och frilansaren.
          </motion.p>

          {/* Progress Bar */}
          <motion.div 
            className="mt-10 relative"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Progress bar container */}
            <div className="h-1.5 bg-border/50 rounded-full overflow-hidden relative">
              {/* Animated fill */}
              <motion.div
                className="h-full bg-gradient-to-r from-primary via-primary to-primary/80 rounded-full relative"
                style={{ width: progressWidth }}
              >
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
              </motion.div>
            </div>
            
            {/* Step indicators */}
            <div className="flex justify-between mt-3">
              {steps.map((step, index) => (
                <motion.div 
                  key={step.title}
                  className="flex flex-col items-center"
                >
                  <motion.div
                    className="w-3 h-3 rounded-full border-2 border-border bg-background transition-all duration-300"
                    style={{
                      borderColor: useTransform(
                        activeStepValue,
                        [index, index + 0.5],
                        ["hsl(var(--border))", "hsl(var(--primary))"]
                      ),
                      backgroundColor: useTransform(
                        activeStepValue,
                        [index, index + 0.5],
                        ["hsl(var(--background))", "hsl(var(--primary))"]
                      ),
                    }}
                  />
                  <span className="text-xs text-muted-foreground mt-2 hidden sm:block">
                    {step.title}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Vertical Timeline */}
        <div className="max-w-3xl mx-auto">
          {steps.map((step, index) => (
            <StepCard
              key={step.title}
              step={step}
              index={index}
              isActive={true} // All cards can be active based on scroll
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
