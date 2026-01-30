import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import heroBackground from "@/assets/hero-background.jpeg";

interface HeroProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const freelancerCategories = [
  "fotograf",
  "hantverkare",
  "webbutvecklare",
  "bröllopsfixare",
  "grafisk designer",
];

const Hero = ({ onRequestFreelancer, onFreelancerSignup }: HeroProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });
  
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % freelancerCategories.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section 
      ref={sectionRef} 
      className="relative min-h-screen flex items-center pt-20 overflow-hidden"
      aria-label="Hjälte-sektion"
    >
      {/* Background Image with Parallax and Zoom */}
      <motion.div 
        className="absolute inset-0 z-0 overflow-hidden will-change-transform"
        style={{ y: backgroundY }}
      >
        <motion.img
          src={heroBackground}
          alt=""
          className="w-full h-full object-cover object-[center_25%] md:object-[center_30%]"
          aria-hidden="true"
          fetchPriority="high"
          loading="eager"
          decoding="async"
          width={1920}
          height={1080}
          initial={{ scale: 1 }}
          animate={{ scale: 1.1 }}
          transition={{ 
            duration: 20, 
            ease: "linear",
            repeat: Infinity,
            repeatType: "reverse"
          }}
        />
        <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
      </motion.div>

      {/* Content with Parallax */}
      <motion.div 
        className="relative z-10 container-custom px-8 md:px-12 will-change-transform"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="heading-hero text-white px-4 leading-tight">
            <span className="text-white/90">Vi hjälper dig att hitta din </span>
            <span className="inline-block relative min-w-[260px] md:min-w-[420px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentIndex}
                  initial={{ opacity: 0, transform: "translateY(20px)", filter: "blur(8px)" }}
                  animate={{ opacity: 1, transform: "translateY(0px)", filter: "blur(0px)" }}
                  exit={{ opacity: 0, transform: "translateY(-20px)", filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  className="inline-block bg-gradient-to-r from-gold via-gold-light to-gold bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(212,164,24,0.3)]"
                >
                  {freelancerCategories[currentIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>
          
          <motion.p 
            className="text-lg md:text-xl leading-relaxed mt-8 max-w-2xl mx-auto text-white/90 px-4 will-change-transform"
            initial={{ opacity: 0, transform: "translateY(30px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          >
            En plattform för företag och privatpersoner som vill hitta rätt frilansare för sitt uppdrag
          </motion.p>

          <motion.div 
            className="flex justify-center mt-10 will-change-transform"
            initial={{ opacity: 0, transform: "translateY(30px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          >
          <motion.button 
            onClick={onRequestFreelancer}
            className="inline-flex items-center justify-center h-14 px-8 text-base font-medium bg-white text-black rounded-full transition-all shadow-[0_8px_32px_rgba(255,255,255,0.15)]"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            Ansök om frilansare
          </motion.button>
          </motion.div>
        </div>
      </motion.div>

    </section>
  );
};

export default Hero;
