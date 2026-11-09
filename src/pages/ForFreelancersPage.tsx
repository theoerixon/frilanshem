import { useState, useRef, useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import { Building2, Wallet, Target, MessageSquare, Sparkles, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import SubscriptionPlanCards from "@/components/SubscriptionPlanCards";
import SEO from "@/components/SEO";

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";

import freelancerHeroVideo from "@/assets/freelancer-hero-video-new.mp4";
import freelancerHeroVideoWebm from "@/assets/freelancer-hero-video.webm";

const billingOptions = [
  {
    icon: Building2,
    label: "Med F-skatt",
    title: "Fakturera via eget företag",
    text: "Har du enskild firma eller aktiebolag fakturerar du kunden direkt med din F-skattsedel.",
  },
  {
    icon: Wallet,
    label: "Utan företag",
    title: "Inget företag? Inga problem",
    text: "Använd en egenanställningstjänst som fakturerar åt dig och betalar ut arvodet som lön.",
  },
];

const benefits = [
  { icon: Target, title: "Relevanta uppdrag", text: "Matchas med uppdrag som passar din kompetens – från både företag och privatpersoner." },
  { icon: MessageSquare, title: "Direktkontakt med kunden", text: "Tydliga ramar och dialog direkt i plattformen, från förfrågan till leverans." },
  { icon: Sparkles, title: "30 dagar gratis", text: "Kom igång utan bindningstid. Byt plan eller avsluta när du vill." },
  { icon: TrendingUp, title: "Återkommande kunder", text: "Bygg långsiktiga relationer och ett starkt rykte genom kundomdömen." },
];

const PremiumHeading = ({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.7, ease: "easeOut" }}
  >
    <p className="text-[11px] md:text-xs font-semibold uppercase tracking-[0.22em] text-foreground/50 mb-4">{eyebrow}</p>
    <h2 className="heading-lg tracking-tight bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-transparent">
      {title}
    </h2>
    <p className="mt-4 max-w-md mx-auto text-base md:text-lg text-muted-foreground leading-relaxed">{subtitle}</p>
  </motion.div>
);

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
    let isVisible = true;
    const tryPlay = () => { if (isVisible && video.paused) video.play().catch(() => {}); };
    const tryPlayIfVisible = () => { window.setTimeout(tryPlay, 150); };
    document.addEventListener("touchstart", tryPlay, { passive: true });
    window.addEventListener("touchend", tryPlay, { passive: true });
    video.addEventListener("pause", tryPlayIfVisible);

    // Fallback: retry when video becomes visible
    const observer = new IntersectionObserver(
      ([entry]) => { isVisible = entry.isIntersecting; if (isVisible) tryPlay(); },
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
      window.removeEventListener("touchend", tryPlay);
      video.removeEventListener("pause", tryPlayIfVisible);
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
                <div className="plan-cards-gloss">
                  <SubscriptionPlanCards showSelectButton={false} />
                </div>
              </motion.div>
            </div>
          </section>

          {/* Billing Info */}
          <section className="pb-24 md:pb-36 bg-background">
            <div className="container-custom px-5 md:px-8">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10 md:mb-14">
                  <PremiumHeading
                    eyebrow="Flexibelt arbetssätt"
                    title="Fakturera på dina villkor"
                    subtitle="Oavsett om du har eget företag eller fakturerar via egenanställning väljer du själv hur du tar betalt."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  {billingOptions.map((opt, index) => (
                    <motion.div
                      key={opt.title}
                      className="step-border-beam relative text-left bg-card/80 border border-border rounded-2xl p-7 md:p-8 shadow-[0_0_40px_rgba(255,255,255,0.04)]"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <div className="absolute top-7 right-7 md:top-8 md:right-8 w-16 h-16 md:w-[72px] md:h-[72px] rounded-full bg-foreground/10 ring-1 ring-foreground/20 shadow-[0_0_20px_rgba(255,255,255,0.06)] flex items-center justify-center">
                        <opt.icon className="w-8 h-8 md:w-9 md:h-9 text-foreground" strokeWidth={1.5} />
                      </div>
                      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-foreground/60 h-16 md:h-[72px] flex items-center mb-4">{opt.label}</p>
                      <h3 className="text-xl md:text-2xl font-bold tracking-tight text-foreground mb-3">{opt.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed font-medium">{opt.text}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="text-center mt-28 md:mt-40 mb-10 md:mb-14">
                  <PremiumHeading
                    eyebrow="Fördelar"
                    title="Allt du behöver för att växa"
                    subtitle="Hitta rätt uppdragsgivare, slipp onödig administration och bygg en stabil kundbas i din egen takt."
                  />
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  {benefits.map((b, index) => (
                    <motion.li
                      key={b.title}
                      className="step-border-beam relative text-left bg-card/80 border border-border p-7 md:p-8 rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.04)]"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
                    >
                      <div className="absolute top-7 right-7 md:top-8 md:right-8 w-16 h-16 md:w-[72px] md:h-[72px] rounded-full bg-foreground/10 ring-1 ring-foreground/20 shadow-[0_0_20px_rgba(255,255,255,0.06)] flex items-center justify-center">
                        <b.icon className="w-8 h-8 md:w-9 md:h-9 text-foreground" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold tracking-tight text-foreground mb-3 min-h-16 md:min-h-[72px] flex items-center pr-24">{b.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed font-medium">{b.text}</p>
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
                  <p className="text-[11px] md:text-xs font-semibold uppercase tracking-[0.22em] text-foreground/50 mb-4">Kom igång</p>
                  <h3 className="heading-lg tracking-tight bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-transparent">
                    Redo att ta nästa uppdrag?
                  </h3>
                  <p className="mt-4 mb-8 md:mb-10 max-w-md mx-auto text-base md:text-lg text-muted-foreground leading-relaxed">
                    Skapa din profil på under två minuter. Helt utan bindningstid eller startavgifter.
                  </p>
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
