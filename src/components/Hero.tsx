import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import heroVideoMobile from "@/assets/hero-video-mobile-new.mp4";
import heroVideoMobileWebm from "@/assets/hero-video-mobile-new.webm";
import heroVideoDesktop from "@/assets/hero-video-desktop.mp4";
import heroVideoDesktopWebm from "@/assets/hero-video-desktop.webm";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [videoLoaded, setVideoLoaded] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % freelancerCategories.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setVideoLoaded(false);

    const playVideo = async () => {
      try {
        video.muted = true;
        await video.play();
      } catch (err) {
        console.log("Autoplay blocked, video will show as background");
      }
    };

    const onReady = () => {
      setVideoLoaded(true);
      playVideo();
    };

    const onError = () => {
      // Gracefully fall back to poster
      setVideoLoaded(true);
    };

    video.addEventListener("canplay", onReady);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("error", onError);
    video.load();

    if (video.readyState >= 3) {
      onReady();
    }

    // Timeout fallback — show poster if video never loads
    const timeout = setTimeout(() => {
      if (!videoLoaded) setVideoLoaded(true);
    }, 5000);

    return () => {
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
      clearTimeout(timeout);
    };
  }, [isMobile]);

  return (
    <section 
      ref={sectionRef} 
      className="relative min-h-screen min-h-[100svh] flex items-center overflow-hidden"
      aria-label="Hjälte-sektion"
    >
      {/* Video backdrop */}
      <div className="absolute inset-0 z-0 bg-[#0F0F10] [transform:translateZ(0)]">
        {/* Video overlays poster when loaded */}
        <video
          ref={videoRef}
          key={isMobile ? "mobile" : "desktop"}
          loop
          muted
          playsInline
          // @ts-ignore webkit-playsinline for iOS
          webkit-playsinline=""
          preload="auto"
          className={`absolute inset-0 w-full h-full object-cover md:object-[70%_center] xl:object-center transition-opacity duration-1000 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
        >
          {isMobile ? (
            <>
              <source src={heroVideoMobileWebm} type="video/webm" />
              <source src={heroVideoMobile} type="video/mp4" />
            </>
          ) : (
            <>
              <source src={heroVideoDesktopWebm} type="video/webm" />
              <source src={heroVideoDesktop} type="video/mp4" />
            </>
          )}
        </video>
        {/* Gradient overlays for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F10] via-[#0F0F10]/50 to-[#0F0F10]/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F10]/70 via-[#0F0F10]/40 md:via-[#0F0F10]/50 to-transparent" />
      </div>

      {/* Content — left-aligned, bottom-anchored */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-16 pt-[var(--header-height)]">
        <div className="max-w-2xl md:max-w-[55%] lg:max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-[#A1A1A6] text-sm md:text-base font-medium tracking-wide uppercase mb-4"
          >
            Frilanshem
          </motion.p>

          <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-[#F5F5F7]">
            <span className="text-[#F5F5F7]/85">Vi hjälper dig att hitta din </span>
            <br className="hidden md:block" />
            <span className="inline-block relative">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentIndex}
                  initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -20, filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                  className="inline-block text-[#F5F5F7]"
                >
                  {freelancerCategories[currentIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
            className="mt-5 text-[#D5D5DA] text-base md:text-lg font-semibold leading-relaxed tracking-tight max-w-lg"
          >
            Vi matchar dig med frilansare i hela Sverige — helt utan kostnad.
          </motion.p>
          
          <motion.div 
            className="relative flex mt-8 will-change-transform"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
          >
            <motion.button 
              onClick={onRequestFreelancer}
              className="group relative cta-border-beam cta-beam-glow inline-flex items-center justify-center h-14 px-8 text-base font-bold tracking-tight bg-white text-black rounded-full transition-all duration-200 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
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
