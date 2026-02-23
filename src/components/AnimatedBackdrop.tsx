import { useState } from "react";
import partnershipBackdrop from "@/assets/partnership-backdrop.jpeg";

const AnimatedBackdrop = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div 
      className="fixed inset-0 z-0 overflow-hidden" 
      aria-hidden="true"
    >
      {/* Base dark background — Apple dark */}
      <div className="absolute inset-0 bg-background" />

      {/* Image Layer */}
      <img
        src={partnershipBackdrop}
        alt=""
        onLoad={() => setIsLoaded(true)}
        className={`absolute inset-0 w-full h-full transition-opacity duration-[1500ms] ease-out ${
          isLoaded ? "opacity-50" : "opacity-0"
        }`}
        style={{ 
          objectFit: "cover",
          objectPosition: "center 40%",
          transform: "translateZ(0)",
        }}
      />

      {/* Primary Gradient Mesh */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 140% 50% at 50% 0%, hsl(240 4% 6% / 0.8) 0%, hsl(240 4% 6% / 0.3) 30%, transparent 55%),
            radial-gradient(ellipse 140% 70% at 50% 100%, hsl(240 4% 6% / 0.9) 0%, hsl(240 4% 6% / 0.5) 25%, transparent 50%),
            radial-gradient(ellipse 70% 130% at 0% 50%, hsl(240 4% 6% / 0.6) 0%, transparent 45%),
            radial-gradient(ellipse 70% 130% at 100% 50%, hsl(240 4% 6% / 0.6) 0%, transparent 45%)
          `,
        }}
      />

      {/* Corner Mesh */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 80% at 0% 0%, hsl(240 4% 6% / 0.75) 0%, transparent 45%),
            radial-gradient(ellipse 80% 80% at 100% 0%, hsl(240 4% 6% / 0.75) 0%, transparent 45%),
            radial-gradient(ellipse 80% 80% at 0% 100%, hsl(240 4% 6% / 0.65) 0%, transparent 45%),
            radial-gradient(ellipse 80% 80% at 100% 100%, hsl(240 4% 6% / 0.65) 0%, transparent 45%)
          `,
        }}
      />

      {/* Center spotlight */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 70% at 50% 50%, transparent 0%, hsl(240 4% 6% / 0.12) 50%, hsl(240 4% 6% / 0.35) 100%)
          `,
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 200px 80px hsl(240 4% 6% / 0.55)",
        }}
      />

      {/* Noise texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};

export default AnimatedBackdrop;
