import { memo } from "react";
import { Check, Star, Shield, Zap, Users, Heart } from "lucide-react";

const keywords = [
  { text: "Professionella frilansare", icon: Star },
  { text: "Trygg matchning", icon: Shield },
  { text: "Snabb leverans", icon: Zap },
  { text: "Kvalitetssäkrade", icon: Check },
  { text: "Personlig service", icon: Heart },
  { text: "Expertis", icon: Users },
  { text: "Flexibla uppdrag", icon: Zap },
  { text: "Verifierade profiler", icon: Check },
];

const MarqueeRow = memo(({ reverse = false }: { reverse?: boolean }) => {
  const duplicatedKeywords = [...keywords, ...keywords];

  return (
    <div className="flex overflow-hidden py-3">
      <div
        className={`flex gap-4 ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
        style={{ willChange: "transform" }}
      >
        {duplicatedKeywords.map((keyword, index) => {
          const Icon = keyword.icon;
          return (
            <div
              key={index}
              className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-colors"
            >
              <Icon className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground whitespace-nowrap">
                {keyword.text}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

MarqueeRow.displayName = "MarqueeRow";

const FeatureMarquee = memo(() => {
  return (
    <section className="py-12 overflow-hidden bg-black/40 backdrop-blur-sm">
      <div className="relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        <MarqueeRow />
        <MarqueeRow reverse />
      </div>

      <style>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        @keyframes marquee-reverse {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }
        
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        
        .animate-marquee-reverse {
          animation: marquee-reverse 30s linear infinite;
        }
        
        .animate-marquee:hover,
        .animate-marquee-reverse:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
});

FeatureMarquee.displayName = "FeatureMarquee";

export default FeatureMarquee;
