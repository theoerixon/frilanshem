import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Star } from "lucide-react";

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

const avatars = [
  { name: "Anna", bg: "bg-gradient-to-br from-pink-400 to-purple-500" },
  { name: "Erik", bg: "bg-gradient-to-br from-blue-400 to-cyan-500" },
  { name: "Sofia", bg: "bg-gradient-to-br from-green-400 to-emerald-500" },
  { name: "Johan", bg: "bg-gradient-to-br from-orange-400 to-red-500" },
];

const Hero = ({ onRequestFreelancer, onFreelancerSignup }: HeroProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });
  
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
      {/* Overlay for text readability */}
      <div className="absolute inset-0 z-[1] bg-black/30" aria-hidden="true" />

      {/* Content with Parallax */}
      <motion.div 
        className="relative z-10 container-custom px-8 md:px-12 will-change-transform"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <div className="max-w-5xl mx-auto text-center">
          {/* Avatar stack + trust indicator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0 }}
            className="flex items-center justify-center gap-4 mb-8"
          >
            <div className="flex -space-x-2">
              {avatars.map((avatar, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 + i * 0.1, duration: 0.4 }}
                  className={`relative w-9 h-9 rounded-full ${avatar.bg} border-2 border-background flex items-center justify-center text-white font-semibold text-xs shadow-lg`}
                  style={{ zIndex: avatars.length - i }}
                >
                  {avatar.name[0]}
                </motion.div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-sm text-white/80">14,000+ användare</span>
            </div>
          </motion.div>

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
            className="flex flex-col sm:flex-row justify-center gap-4 mt-10 will-change-transform"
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
            
            <motion.button 
              onClick={onFreelancerSignup}
              className="inline-flex items-center justify-center h-14 px-8 text-base font-medium border-2 border-white/30 text-white rounded-full transition-all hover:bg-white hover:text-black"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              Bli frilansare
            </motion.button>
          </motion.div>
        </div>
      </motion.div>

    </section>
  );
};

export default Hero;
