import { useState, useRef, useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import ScrollReveal from "@/components/ScrollReveal";
import { motion, AnimatePresence } from "framer-motion";
import { Handshake, Search, Shield, Star, ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import FreelancerSignupModal from "@/components/FreelancerSignupModal";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";
import SEO from "@/components/SEO";
import aboutHeroVideoWebm from "@/assets/about-hero-video.webm";

const coreValues = [
  {
    icon: Handshake,
    title: "Vinnare på båda sidor",
    description: "Varje uppdrag ska vara en vinst för både kund och frilansare – rättvis ersättning, nöjda parter"
  },
  {
    icon: Search,
    title: "Slipp leta",
    description: "Vi matchar dig med rätt kompetens direkt – du väljer, vi sköter resten"
  },
  {
    icon: Shield,
    title: "Trygghet i varje steg",
    description: "Tydliga avtal, säkra betalningar och full transparens genom hela processen"
  },
  {
    icon: Star,
    title: "Kvalitet utan kompromiss",
    description: "Bara verifierade proffs som levererar resultat i toppklass"
  }
];

const AboutUs = () => {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [companyInfoOpen, setCompanyInfoOpen] = useState(false);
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
          title="Om oss – Frilanshem"
          description="Frilanshem kopplar ihop företag och privatpersoner med kvalitetsgranskade frilansare i Sverige. Läs om vår vision och kärnvärden."
          canonical="/om-oss"
        />
        <Header
          onRequestFreelancer={() => setIsRequestModalOpen(true)} 
        />
      
      <main>
        {/* Cinematic Video Header */}
        <section className="relative w-full h-[65vh] md:h-[75vh] overflow-hidden bg-[#0F0F10]">
          <video
            ref={videoRef}
            key="about-hero"
            loop
            muted
            playsInline
            // @ts-ignore webkit-playsinline for iOS Safari
            webkit-playsinline=""
            preload="auto"
            poster="/images/about-hero-poster.webp"
            className={`w-full h-full object-cover transition-opacity duration-1000 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
          >
            <source src={aboutHeroVideoWebm} type="video/webm" />
          </video>
          {/* Dark overlay for contrast */}
          <div className="absolute inset-0 bg-black/45" />
          {/* Bottom fade into content */}
          <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0F0F10] via-[#0F0F10]/70 to-transparent" />
        </section>

        {/* Text Content overlapping video */}
        <section className="relative z-10 -mt-36 md:-mt-44 pb-16 md:pb-20">
          <div className="container-custom px-5 md:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <motion.span
                className="inline-block text-[11px] md:text-xs font-semibold uppercase tracking-[0.25em] text-[#A1A1A6] mb-4 md:mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >
                Om oss
              </motion.span>
              <motion.h1 
                className="text-[2rem] leading-[1.1] md:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.03em] text-white mb-5 md:mb-7"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
              >
                Frilanshem
              </motion.h1>
              <motion.p 
                className="text-[15px] md:text-lg font-normal text-[#BCBCC4] leading-[1.6] max-w-xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.4 }}
              >
                Vi skapade Frilanshem med ett enda mål: att du aldrig ska behöva lägga tid på att leta efter rätt frilansare igen. Vi matchar dig med verifierade proffs – snabbt, tryggt och med fokus på att alla parter går ut som vinnare.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="section-padding bg-[#0F0F10]">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <ScrollReveal variant="fadeUp">
                <motion.h2
                  className="text-2xl md:text-3xl font-semibold text-[#F5F5F7] text-center mb-6 tracking-tight"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Vår vision
                </motion.h2>
                <p className="text-lg md:text-xl text-[#A1A1A6] leading-relaxed text-center">
                  Vi grundade Frilanshem för att vi själva upplevde hur tidskrävande och osäkert det var att hitta rätt kompetens. Oändliga sökningar, oseriösa anbud och oklara villkor – det var vardag. Därför byggde vi en plattform där matchningen sker åt dig och där varje uppdrag är utformat så att både kunden och frilansaren går ut som vinnare. Det är hela vår vision: en rättvis frilansmarknad där kvalitet och trygghet alltid kommer först.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </section>


        {/* For Companies Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto">
              <ScrollReveal variant="fadeUp" delay={0.1}>
                <div className="space-y-6 text-center">
                  <motion.h2
                    className="text-2xl md:text-3xl font-semibold text-[#F5F5F7]"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    För uppdragsgivare
                  </motion.h2>
                   <p className="text-[#A1A1A6] leading-relaxed">
                    Slipp timmar av sökande och jämförande. Berätta vad du behöver – vi matchar dig direkt med handplockade, verifierade frilansare som passar just ditt projekt.
                  </p>
                  <div className="bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl p-6 space-y-3 max-w-lg mx-auto">
                    <p className="font-medium text-[#F5F5F7]">Så enkelt fungerar det:</p>
                    <ol className="space-y-2 text-[#A1A1A6]">
                      <li className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-sm font-medium">1</span>
                        <span>Du beskriver ditt projekt – vi lyssnar</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-sm font-medium">2</span>
                        <span>Vi matchar dig med de bästa kandidaterna</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-sm font-medium">3</span>
                        <span>Du väljer – projektet levereras tryggt och smidigt</span>
                      </li>
                    </ol>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* For Freelancers Section */}
        <section className="section-padding bg-[#0F0F10]">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto">
              <ScrollReveal variant="fadeUp" delay={0.1}>
                <div className="space-y-6 text-center">
                  <motion.h2
                    className="text-2xl md:text-3xl font-semibold text-[#F5F5F7]"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    För frilansare
                  </motion.h2>
                   <p className="text-[#A1A1A6] leading-relaxed">
                    Hos oss får du seriösa, välbetalda uppdrag där din kompetens verkligen värderas. Inga budkrig, inga osäkra villkor – bara rätt matchning med kunder som förstår värdet av kvalitet.
                  </p>
                  <p className="text-[#A1A1A6] leading-relaxed">
                    Vi vill att du ska gå ut som vinnare efter varje uppdrag – med rättvis ersättning, tydliga avtal och nöjda kunder som kommer tillbaka.
                  </p>
                  <div className="bg-[#1C1C1E] border border-[#2A2A2E] text-[#F5F5F7] rounded-2xl p-6 max-w-lg mx-auto">
                    <p className="font-medium">
                      Rätt matchning = bättre uppdrag, rättvis betalning och långsiktiga relationer.
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Core Values Section */}
        <section className="section-padding bg-[#0F0F10]">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <ScrollReveal variant="fadeUp">
                <motion.h2
                  className="text-2xl md:text-3xl font-semibold text-[#F5F5F7] text-center mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Våra kärnpunkter
                </motion.h2>
                <p className="text-lg text-[#A1A1A6] text-center mb-8 tracking-wide">
                  Fyra principer som genomsyrar allt vi gör – från hur vi matchar uppdrag till hur vi bygger långsiktiga relationer
                </p>
              </ScrollReveal>
              
              <div className="grid sm:grid-cols-2 gap-6">
                {coreValues.map((value, index) => (
                  <ScrollReveal key={value.title} variant="scale" delay={0.1 * index}>
                    <motion.div 
                      className="bg-background rounded-2xl p-6 flex items-start gap-4 h-full border border-border/50"
                      whileHover={{ y: -4, boxShadow: "0 20px 40px -20px rgba(255,255,255,0.1)" }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                        <value.icon className="w-6 h-6 text-[#F5F5F7]" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-[#F5F5F7]">{value.title}</h3>
                        <p className="text-[#A1A1A6] text-sm mt-1">{value.description}</p>
                      </div>
                    </motion.div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Closing Section */}
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
              <ScrollReveal variant="blur">
                <p className="text-lg md:text-xl text-[#A1A1A6] leading-relaxed mb-8">
                  Frilanshem finns för att göra frilansmarknaden rättvis för alla. Oavsett om du är ett företag som behöver rätt kompetens imorgon eller en frilansare som vill ha uppdrag där dina skills värderas – vi ser till att båda parter alltid går ut som vinnare.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="fadeUp" delay={0.2}>
                <p className="text-2xl md:text-3xl font-semibold text-[#F5F5F7]">
                  Välkommen till Frilanshem
                </p>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section-padding bg-gradient-to-br from-[#0F0F10] to-[#0A0A0B] text-[#F5F5F7] border-t border-[#2A2A2E]">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto text-center">
              <ScrollReveal variant="slideUp">
                <motion.h2
                  className="text-3xl md:text-4xl font-semibold mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Redo att komma igång?
                </motion.h2>
                <p className="text-lg text-[#A1A1A6] mb-8">
                  Oavsett om du söker en frilansare eller vill bli en del av vårt nätverk – 
                  vi finns här för att hjälpa dig.
                </p>
                <div className="flex justify-center">
                  <motion.button 
                    onClick={() => setIsRequestModalOpen(true)}
                    className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium bg-white text-black rounded-full hover:bg-white/90 transition-all shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Ansök gratis
                  </motion.button>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Företagsinformation */}
        <section className="section-padding bg-[#0F0F10] border-t border-[#2A2A2E]">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto">
              <ScrollReveal variant="fadeUp">
                <motion.h2
                  className="text-2xl md:text-3xl font-semibold text-[#F5F5F7] text-center mb-8 tracking-tight"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Företagsinformation
                </motion.h2>
                <div className="bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setCompanyInfoOpen((v) => !v)}
                    aria-expanded={companyInfoOpen}
                    aria-controls="company-info-panel"
                    className="w-full flex items-center justify-between gap-4 px-6 md:px-8 py-5 text-left hover:bg-white/[0.02] transition-colors duration-300"
                  >
                    <span className="flex flex-col">
                      <span className="text-[15px] font-medium text-[#F5F5F7]">Företagsuppgifter</span>
                      <span className="text-[13px] text-[#A1A1A6]">Frilanshem · Enskild firma</span>
                    </span>
                    <motion.span
                      animate={{ rotate: companyInfoOpen ? 180 : 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="text-[#A1A1A6] shrink-0"
                    >
                      <ChevronDown className="w-5 h-5" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {companyInfoOpen && (
                      <motion.div
                        id="company-info-panel"
                        key="company-info-panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.35, ease: "easeOut" },
                        }}
                        style={{ overflow: "hidden" }}
                      >
                        <div className="px-6 md:px-8 pb-6 md:pb-8 pt-2 border-t border-[#2A2A2E]">
                          <dl className="space-y-4 text-[15px] pt-6">
                            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4">
                              <dt className="text-[#A1A1A6]">Företagsnamn</dt>
                              <dd className="text-[#F5F5F7]">Frilanshem</dd>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4">
                              <dt className="text-[#A1A1A6]">Företagsform</dt>
                              <dd className="text-[#F5F5F7]">Enskild firma (EF)</dd>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4">
                              <dt className="text-[#A1A1A6]">Innehavare</dt>
                              <dd className="text-[#F5F5F7]">Theo Åke Erik Kjellström</dd>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4">
                              <dt className="text-[#A1A1A6]">Adress</dt>
                              <dd className="text-[#F5F5F7]">Vilkmansgatan 40, 549 66 Skövde, Sverige</dd>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4">
                              <dt className="text-[#A1A1A6]">Kontakt</dt>
                              <dd>
                                <a href="mailto:support@frilanshem.se" className="text-[#F5F5F7] hover:underline">
                                  support@frilanshem.se
                                </a>
                              </dd>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4">
                              <dt className="text-[#A1A1A6]">Moms</dt>
                              <dd className="text-[#F5F5F7]">Momsregistrerad i Sverige</dd>
                            </div>
                          </dl>
                          <p className="text-[13px] text-[#A1A1A6] leading-relaxed mt-6 pt-6 border-t border-[#2A2A2E]">
                            Theo Åke Erik Kjellström är personuppgiftsansvarig och ansvarig för efterlevnad av GDPR,
                            integritetspolicy, användarvillkor och cookiepolicy. Organisationsnummer (personnummer för enskild
                            firma) lämnas ut på begäran till parter med rättsligt behov via support@frilanshem.se.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>
      </main>


      <Footer />
      <FreelancerSignupModal 
        open={isSignupModalOpen} 
        onOpenChange={setIsSignupModalOpen} 
      />
      <RequestFreelancerModal 
        open={isRequestModalOpen} 
        onOpenChange={setIsRequestModalOpen} 
      />
    </div>
    </PageTransition>
  );
};

export default AboutUs;
