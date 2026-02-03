import { useState } from "react";
import partnershipBackdrop from "@/assets/partnership-backdrop.jpeg";

const AnimatedBackdrop = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div 
      className="fixed inset-0 z-0 overflow-hidden" 
      aria-hidden="true"
      style={{ contain: "strict" }}
    >
      {/* Base dark background */}
      <div className="absolute inset-0 bg-[#050505]" />

      {/* Fallback background while image loads */}
      <div 
        className={`absolute inset-0 bg-[#050505] transition-opacity duration-1000 ${
          isLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      />

      {/* Image Layer with subtle zoom animation */}
      <img
        src={partnershipBackdrop}
        alt=""
        onLoad={() => setIsLoaded(true)}
        className={`absolute inset-0 w-full h-full transition-all duration-[1500ms] ease-out ${
          isLoaded ? "opacity-40 scale-100" : "opacity-0 scale-[1.02]"
        }`}
        style={{ 
          objectFit: "cover",
          objectPosition: "center 45%",
          willChange: "transform, opacity",
          transform: "translateZ(0)",
        }}
      />

      {/* Primary Gradient Mesh - Darker edges, clear center */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 140% 90% at 50% 0%, rgba(5, 5, 5, 0.98) 0%, rgba(5, 5, 5, 0.7) 30%, transparent 55%),
            radial-gradient(ellipse 140% 90% at 50% 100%, rgba(5, 5, 5, 0.98) 0%, rgba(5, 5, 5, 0.7) 30%, transparent 55%),
            radial-gradient(ellipse 90% 130% at 0% 50%, rgba(5, 5, 5, 0.90) 0%, transparent 50%),
            radial-gradient(ellipse 90% 130% at 100% 50%, rgba(5, 5, 5, 0.90) 0%, transparent 50%)
          `,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Corner Mesh - Deep shadows */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 100% 100% at 0% 0%, rgba(5, 5, 5, 0.95) 0%, transparent 50%),
            radial-gradient(ellipse 100% 100% at 100% 0%, rgba(5, 5, 5, 0.95) 0%, transparent 50%),
            radial-gradient(ellipse 100% 100% at 0% 100%, rgba(5, 5, 5, 0.90) 0%, transparent 50%),
            radial-gradient(ellipse 100% 100% at 100% 100%, rgba(5, 5, 5, 0.90) 0%, transparent 50%)
          `,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Center spotlight - Subtle visibility for handshake */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 70% 60% at 50% 50%, transparent 0%, rgba(5, 5, 5, 0.20) 40%, rgba(5, 5, 5, 0.50) 100%)
          `,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Premium Vignette Effect - Soft frame */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 250px 100px rgba(5, 5, 5, 0.70)",
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Subtle noise texture overlay for depth */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};

export default AnimatedBackdrop;
