import { useState, useRef, useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import { motion } from "framer-motion";
import { Handshake, Search, Shield, Star, Building2, Briefcase, FileText, Users, CheckCircle2, type LucideIcon } from "lucide-react";
import Footer from "@/components/Footer";
import FreelancerSignupModal from "@/components/FreelancerSignupModal";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";
import SEO from "@/components/SEO";
import aboutHeroVideoWebm from "@/assets/about-hero-video.webm";

const coreValues = [
  {
    icon: Handshake,
    label: "Rättvisa", title: "Vinnare på båda sidor",
    description: "Varje uppdrag ska vara en vinst för både kund och frilansare – rättvis ersättning, nöjda parter"
  },
  {
    icon: Search,
    label: "Enkelhet", title: "Slipp leta",
    description: "Vi matchar dig med rätt kompetens direkt – ni har direktkontakt och styr uppdraget själva"
  },
  {
    icon: Shield,
    label: "Trygghet", title: "Trygghet i varje steg",
    description: "Tydliga överenskommelser, direkt fakturering mellan parterna och full transparens genom hela processen"
  },
  {
    icon: Star,
    label: "Kvalitet", title: "Kvalitet utan kompromiss",
    description: "Engagerade frilansare med fokus på att leverera ett bra resultat"
  }
];

const audiences = [
  { icon: Building2, label: "Uppdragsgivare", title: "Rätt kompetens direkt", text: "Slipp timmar av sökande. Berätta vad du behöver så matchas du med frilansare som passar ditt projekt." },
  { icon: Briefcase, label: "Frilansare", title: "Uppdrag som värderas", text: "Inga budkrig eller osäkra villkor – bara rätt matchning, tydliga avtal och kunder som kommer tillbaka." },
];

const steps = [
  { icon: FileText, title: "Beskriv projektet", text: "Berätta vad du behöver." },
  { icon: Users, title: "Bli matchad", text: "Vi kopplar dig med rätt frilansare." },
  { icon: CheckCircle2, title: "Tryggt levererat", text: "Godkänn leveransen innan betalning." },
];

const PremiumHeading = ({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: "easeOut" }}>
    <p className="text-[11px] md:text-xs font-semibold uppercase tracking-[0.22em] text-foreground/50 mb-4">{eyebrow}</p>
    <h2 className="heading-lg tracking-tight bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-transparent">{title}</h2>
    <p className="mt-4 max-w-md mx-auto text-base md:text-lg text-muted-foreground leading-relaxed">{subtitle}</p>
  </motion.div>
);

const PremiumCard = ({ icon: Icon, label, title, text, index }: { icon: LucideIcon; label: string; title: string; text: string; index: number }) => (
  <motion.div
    className="relative text-left bg-card/80 border border-border rounded-2xl p-7 md:p-8 shadow-[0_0_40px_rgba(255,255,255,0.04)] h-full"
    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }}
  >
    <div className="absolute top-7 right-7 md:top-8 md:right-8 w-16 h-16 md:w-[72px] md:h-[72px] rounded-full bg-foreground/10 ring-1 ring-foreground/20 shadow-[0_0_20px_rgba(255,255,255,0.06)] flex items-center justify-center">
      <Icon className="w-8 h-8 md:w-9 md:h-9 text-foreground" strokeWidth={1.5} />
    </div>
    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-foreground/60 h-16 md:h-[72px] flex items-center mb-4">{label}</p>
    <h3 className="text-xl md:text-2xl font-bold tracking-tight text-foreground mb-3">{title}</h3>
    <p className="text-sm text-muted-foreground leading-relaxed font-medium">{text}</p>
  </motion.div>
);

const AboutUs = () => {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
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
          title="Om oss – Frilanshem"
          description="Frilanshem kopplar ihop företag och privatpersoner med frilansare i Sverige. Läs om vår vision och kärnvärden."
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
                Om oss på Frilanshem
              </motion.h1>
              <motion.p 
                className="text-[15px] md:text-lg font-normal text-[#BCBCC4] leading-[1.6] max-w-xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.4 }}
              >
                Vi skapade Frilanshem med ett enda mål: att du aldrig ska behöva lägga tid på att leta efter rätt frilansare igen. Vi matchar dig med rätt kompetens – snabbt, tryggt och med fokus på att alla parter går ut som vinnare.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Vision */}
        <section className="py-20 md:py-32 bg-[#0F0F10]">
          <div className="container-custom px-5 md:px-8">
            <div className="max-w-2xl mx-auto text-center">
              <PremiumHeading
                eyebrow="Vår vision"
                title="En rättvis frilansmarknad"
                subtitle="Vi upplevde själva hur tidskrävande och osäkert det var att hitta rätt kompetens. Därför byggde vi en plattform där matchningen sker åt dig – och där både kund och frilansare går ut som vinnare."
              />
            </div>
          </div>
        </section>

        {/* Audiences */}
        <section className="py-24 md:py-36 bg-[#0F0F10] border-t border-[#2A2A2E]">
          <div className="container-custom px-5 md:px-8">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-10 md:mb-14">
                <PremiumHeading
                  eyebrow="För alla parter"
                  title="Byggt för båda sidor"
                  subtitle="Oavsett om du söker kompetens eller erbjuder den får du en enkel och trygg väg till rätt uppdrag."
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                {audiences.map((a, index) => (
                  <PremiumCard key={a.title} icon={a.icon} label={a.label} title={a.title} text={a.text} index={index} />
                ))}
              </div>

              <div className="text-center mt-28 md:mt-40 mb-10 md:mb-14">
                <PremiumHeading
                  eyebrow="Så fungerar det"
                  title="Enkelt från start"
                  subtitle="Tre steg från behov till levererat uppdrag."
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                {steps.map((s, index) => (
                  <PremiumCard key={s.title} icon={s.icon} label={`Steg ${index + 1}`} title={s.title} text={s.text} index={index} />
                ))}
              </div>

              <div className="text-center mt-28 md:mt-40 mb-10 md:mb-14">
                <PremiumHeading
                  eyebrow="Kärnpunkter"
                  title="Det vi står för"
                  subtitle="Fyra principer som genomsyrar allt vi gör."
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                {coreValues.map((v, index) => (
                  <PremiumCard key={v.title} icon={v.icon} label={v.label} title={v.title} text={v.description} index={index} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 md:py-36 bg-[#0F0F10] border-t border-[#2A2A2E]">
          <div className="container-custom px-5 md:px-8">
            <div className="max-w-2xl mx-auto text-center">
              <PremiumHeading
                eyebrow="Välkommen till Frilanshem"
                title="Redo att komma igång?"
                subtitle="Beskriv ditt uppdrag så matchar vi dig med rätt frilansare – helt utan kostnad."
              />
              <div className="mt-8 md:mt-10 flex justify-center">
                <button
                  onClick={() => setIsRequestModalOpen(true)}
                  className="bg-white hover:bg-white/90 text-black font-semibold px-8 md:px-10 py-4 md:py-5 text-sm md:text-base rounded-full shadow-[0_0_40px_rgba(255,255,255,0.08)] transition-all duration-300"
                >
                  Ansök gratis
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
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
