import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import heroVideo from "@/assets/hero-video.mp4";

interface HeroProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const freelancerCategories = [
  "webbutvecklare",
  "grafisk designer",
  "copywriter",
  "fotograf",
  "videograf",
  "marknadsförare",
  "illustratör",
  "app-utvecklare",
];

const Hero = ({ onRequestFreelancer, onFreelancerSignup }: HeroProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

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
      {/* Background Video with Parallax */}
      <motion.div 
        className="absolute inset-0 z-0"
        style={{ y }}
      >
        {/* Fallback background while video loads */}
        <div 
          className={`absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800 transition-opacity duration-500 ${isVideoLoaded ? 'opacity-0' : 'opacity-100'}`} 
          aria-hidden="true"
        />
        
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster="/hero-poster.jpg"
          onCanPlayThrough={() => setIsVideoLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-500 ${isVideoLoaded ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden="true"
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px]" aria-hidden="true" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10 container-custom px-8 md:px-12">
        <div className="max-w-5xl mx-auto text-center">
          <motion.h1 
            className="heading-hero text-white px-4 leading-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <span className="text-white/90">Vi hjälper dig att hitta din </span>
            <span className="inline-block relative min-w-[280px] md:min-w-[320px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentIndex}
                  initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -20, filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  className="inline-block bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent"
                >
                  {freelancerCategories[currentIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>
          
          <motion.p 
            className="text-lg md:text-xl leading-relaxed mt-8 max-w-2xl mx-auto text-white/90 px-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          >
            Hemmaplatsen där du som företag eller privatperson kan hitta din frilansare som gör jobbet!
          </motion.p>

          <motion.div 
            className="flex justify-center mt-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          >
            <button 
              onClick={onRequestFreelancer}
              className="inline-flex items-center justify-center h-14 px-8 text-base font-medium bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity hover-lift"
            >
              Ansök om frilansare
            </button>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div 
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <div className="w-6 h-10 border-2 border-foreground/30 rounded-full flex justify-center pt-2">
          <div className="w-1 h-2 bg-foreground/50 rounded-full animate-bounce" />
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
