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
      {/* Fallback background while image loads */}
      <div 
        className={`absolute inset-0 bg-[#030303] transition-opacity duration-1000 ${
          isLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      />

      {/* Image Layer with subtle zoom animation */}
      <img
        src={partnershipBackdrop}
        alt=""
        onLoad={() => setIsLoaded(true)}
        className={`absolute inset-0 w-full h-full transition-all duration-[1500ms] ease-out ${
          isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-[1.02]"
        }`}
        style={{ 
          objectFit: "cover",
          objectPosition: "center 35%",
          willChange: "transform, opacity",
          transform: "translateZ(0)",
        }}
      />

      {/* Strategic Vertical Gradient - Hides faces, reveals handshake */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(
            to bottom,
            rgba(0, 0, 0, 0.95) 0%,
            rgba(0, 0, 0, 0.85) 20%,
            rgba(0, 0, 0, 0.45) 35%,
            rgba(0, 0, 0, 0.20) 50%,
            rgba(0, 0, 0, 0.45) 65%,
            rgba(0, 0, 0, 0.80) 80%,
            rgba(0, 0, 0, 0.95) 100%
          )`,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Radial Spotlight - Draws focus to center (handshake area) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(
            ellipse 80% 60% at 50% 50%,
            transparent 0%,
            rgba(0, 0, 0, 0.30) 50%,
            rgba(0, 0, 0, 0.70) 100%
          )`,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Side Gradients - Darken edges for premium feel */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(to right, rgba(0, 0, 0, 0.80) 0%, transparent 30%, transparent 70%, rgba(0, 0, 0, 0.80) 100%)
          `,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Premium Vignette Effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 250px 100px rgba(0, 0, 0, 0.90)",
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />
    </div>
  );
};

export default AnimatedBackdrop;
