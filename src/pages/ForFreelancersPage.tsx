import { useState, useRef, useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import { CheckCircle, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import SubscriptionPlanCards from "@/components/SubscriptionPlanCards";
import SEO from "@/components/SEO";

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";

import freelancerHeroVideo from "@/assets/freelancer-hero-video-new.mp4";
import freelancerHeroVideoWebm from "@/assets/freelancer-hero-video.webm";

const benefits = [
  "Bli en del av ett nätverk med frilansare",
  "Få uppdrag som matchar din kompetens och erfarenhet",
  "Fokusera på det du är bäst på – hitta relevanta uppdrag direkt via plattformen",
  "Bygg långsiktiga relationer med återkommande kunder",
];

const ForFreelancersPage = () => {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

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
      setVideoLoaded(true);
    };

    video.addEventListener("canplay", onReady);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("error", onError);
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.load();

    if (video.readyState >= 3) {
      onReady();
    }

    // Fallback: retry on user interaction (iOS Safari)
    const tryPlay = () => { if (video.paused) video.play().catch(() => {}); };
    document.addEventListener("touchstart", tryPlay, { once: true });

    // Fallback: retry when video becomes visible
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) tryPlay(); },
      { threshold: 0.1 }
    );
    observer.observe(video);

    const timeout = setTimeout(() => {
      if (!videoLoaded) setVideoLoaded(true);
    }, 5000);

    return () => {
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
      document.removeEventListener("touchstart", tryPlay);
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, []);

  return (
    <PageTransition>
      <div className="min-h-screen bg-[#0F0F10]">
        <SEO
          title="För frilansare – Bli en del av Frilanshem"
          description="Bygg din karriär som frilansare med Frilanshem. Hitta uppdrag som matchar din kompetens via en strukturerad matchningsplattform. 30 dagars gratis provperiod."
          canonical="/for-frilansare"
        />
        <Header onRequestFreelancer={() => setIsRequestModalOpen(true)} />

        <main>
          {/* Cinematic Video Header */}
          <section className="relative w-full h-[65vh] md:h-[75vh] overflow-hidden bg-[#0F0F10]">
            <video
              ref={videoRef}
              key="freelancer-hero"
              poster="/images/freelancer-hero-poster.webp"
              loop
              muted
              playsInline
              // @ts-ignore webkit-playsinline for iOS
              webkit-playsinline=""
              preload="auto"
              className={`w-full h-full object-cover transition-opacity duration-1000 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
            >
              <source src={freelancerHeroVideoWebm} type="video/webm" />
              <source src={freelancerHeroVideo} type="video/mp4" />
            </video>
            {/* Dark overlay for contrast */}
            <div className="absolute inset-0 bg-black/45" />
            {/* Bottom fade into content */}
            <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0F0F10] via-[#0F0F10]/70 to-transparent" />
          </section>

          {/* Text Content */}
          <section className="relative z-10 -mt-36 md:-mt-44 pb-28 md:pb-40">
            <div className="container-custom px-5 md:px-8">
              <div className="max-w-3xl mx-auto text-center">
                <motion.span
                  className="inline-block text-[11px] md:text-xs font-semibold uppercase tracking-[0.25em] text-[#A1A1A6] mb-4 md:mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  För frilansare
                </motion.span>
                <motion.h1
                  className="heading-hero text-[2rem] md:text-5xl lg:text-[3.5rem] mb-5 md:mb-7 bg-gradient-to-b from-white via-white to-white/75 bg-clip-text text-transparent"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
                >
                  Bygg din karriär med Frilanshem
                </motion.h1>
                <motion.p
                  className="text-[15px] md:text-lg font-normal text-[#BCBCC4] leading-[1.6] max-w-xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.4 }}
                >
                  Välj ett abonnemang och få tillgång till spännande uppdrag från både företag och privatpersoner.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.6 }}
                  className="mt-8 md:mt-10"
                >
                  <Button
                    asChild
                    size="lg"
                    className="group relative overflow-hidden bg-white hover:bg-white/90 text-black font-semibold px-8 md:px-10 py-5 md:py-6 text-sm md:text-base rounded-full shadow-[0_0_40px_rgba(255,255,255,0.08)] transition-all duration-300 hover:shadow-[0_0_50px_rgba(255,255,255,0.15)]"
                  >
                    <Link to="/frilansare/logga-in?mode=signup">
                      <span className="relative z-10">Skapa frilansarkonto</span>
                    </Link>
                  </Button>
                </motion.div>
              </div>
            </div>
          </section>


          {/* Subscription Plans */}
          <section className="pb-28 md:pb-40 bg-[#0F0F10]">
            <div className="container-custom px-5 md:px-8">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >
                <SubscriptionPlanCards showSelectButton={false} />
              </motion.div>
            </div>
          </section>

          {/* Billing Info */}
          <section className="py-24 md:py-36 bg-[#0F0F10] border-t border-[#2A2A2E]">
            <div className="container-custom px-5 md:px-8">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10 md:mb-14">
                  <motion.h2
                    className="heading-lg text-[#F5F5F7] bg-gradient-to-b from-[#F5F5F7] to-[#BCBCC4] bg-clip-text text-transparent"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    Gällande fakturering
                  </motion.h2>
                </div>

                <motion.div 
                  className="bg-gradient-to-b from-[#1C1C1E] to-[#161618] border border-[#2A2A2E] rounded-2xl p-7 md:p-10 text-center shadow-[0_10px_40px_-15px_rgba(0,0,0,0.5)]"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 md:mb-5">
                    <AlertTriangle className="w-4 h-4 md:w-5 md:h-5 text-[#A1A1A6]" />
                  </div>
                  <h3 className="font-semibold text-[#F5F5F7] mb-2 md:mb-3 text-base md:text-lg">Viktig information om fakturering</h3>
                  <p className="text-xs md:text-sm text-white/80 mb-3 md:mb-4 leading-relaxed max-w-md mx-auto">
                    Som frilansare på Frilanshem ansvarar du själv för att fakturera dina uppdrag via ditt eget företag med F-skattsedel.
                  </p>
                  <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-md mx-auto">
                    <strong className="text-white">Saknar du företag eller F-skatt?</strong> Vi rekommenderar att du använder en faktureringspartner.
                  </p>
                </motion.div>

                <div className="text-center mt-28 md:mt-40 mb-10 md:mb-14">
                  <motion.h2
                    className="heading-lg text-[#F5F5F7] bg-gradient-to-b from-[#F5F5F7] to-[#BCBCC4] bg-clip-text text-transparent"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    Det här får du som frilansare
                  </motion.h2>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  {benefits.map((benefit, index) => (
                    <motion.li
                      key={index}
                      className="flex flex-col items-center text-center gap-3 md:gap-4 bg-gradient-to-b from-[#1C1C1E] to-[#161618] border border-[#2A2A2E] p-5 md:p-7 rounded-2xl hover:border-white/15 transition-colors shadow-[0_10px_30px_-15px_rgba(0,0,0,0.5)]"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
                    >
                      <div className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 ring-1 ring-white/10">
                        <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-white" />
                      </div>
                      <span className="text-sm md:text-base font-medium text-white/85 leading-relaxed">{benefit}</span>
                    </motion.li>
                  ))}
                </ul>

                <motion.div
                  className="mt-28 md:mt-40 text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <h3 className="heading-lg text-[#F5F5F7] mb-6 md:mb-8 bg-gradient-to-b from-[#F5F5F7] to-[#BCBCC4] bg-clip-text text-transparent">
                    Börja din frilansresa idag!
                  </h3>
                  <Button 
                    asChild 
                    size="lg" 
                    className="group relative overflow-hidden bg-white hover:bg-white/90 text-black font-semibold px-8 md:px-10 py-5 md:py-6 text-sm md:text-base rounded-full shadow-[0_4px_16px_rgba(255,255,255,0.15)] transition-all duration-300"
                  >
                    <Link to="/frilansare/logga-in?mode=signup">
                      <span className="relative z-10">Skapa frilansarkonto</span>
                    </Link>
                  </Button>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
        <RequestFreelancerModal open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen} />
      </div>
    </PageTransition>
  );
};

export default ForFreelancersPage;
