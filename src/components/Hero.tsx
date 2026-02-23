import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";

interface HeroProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const freelancerCategories = [
  "hantverkare",
  "städare",
  "fotograf",
  "webbutvecklare",
  "hundvakt",
  "grafisk designer",
  "hemstylist",
  "bröllopsfixare",
  "tapetserare",
  "violinist",
];

const Hero = ({ onRequestFreelancer, onFreelancerSignup }: HeroProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % freelancerCategories.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section 
      ref={sectionRef} 
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      aria-label="Hjälte-sektion"
    >
      <div className="relative z-10 container-custom px-8 md:px-12">
        <div className="max-w-5xl mx-auto text-center flex flex-col items-center justify-center">
          <h1 className="heading-hero text-foreground px-4">
            <span className="text-foreground/85">Vi hjälper dig att hitta din </span>
            <span className="inline-block relative min-w-[260px] md:min-w-[420px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentIndex}
                  initial={{ opacity: 0, transform: "translateY(20px)", filter: "blur(8px)" }}
                  animate={{ opacity: 1, transform: "translateY(0px)", filter: "blur(0px)" }}
                  exit={{ opacity: 0, transform: "translateY(-20px)", filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  className="inline-block text-foreground"
                >
                  {freelancerCategories[currentIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>
          
          <motion.div 
            className="flex justify-center mt-8 md:mt-10 will-change-transform"
            initial={{ opacity: 0, transform: "translateY(30px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
          >
            <motion.button 
              onClick={onRequestFreelancer}
              className="group relative overflow-hidden inline-flex items-center justify-center h-14 px-8 text-base font-medium bg-foreground text-background rounded-full transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
            >
              <span className="relative z-10">Ansök gratis</span>
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
