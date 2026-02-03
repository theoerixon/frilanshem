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
          objectPosition: "center 45%",
          willChange: "transform, opacity",
          transform: "translateZ(0)",
        }}
      />

      {/* Gradient Mesh Overlay - Multiple layered radial gradients */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 120% 80% at 50% 0%, rgba(0, 0, 0, 0.95) 0%, transparent 60%),
            radial-gradient(ellipse 120% 80% at 50% 100%, rgba(0, 0, 0, 0.95) 0%, transparent 60%),
            radial-gradient(ellipse 80% 120% at 0% 50%, rgba(0, 0, 0, 0.85) 0%, transparent 50%),
            radial-gradient(ellipse 80% 120% at 100% 50%, rgba(0, 0, 0, 0.85) 0%, transparent 50%),
            radial-gradient(ellipse 60% 50% at 50% 50%, transparent 0%, rgba(0, 0, 0, 0.15) 100%)
          `,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Corner Mesh Points */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 80% at 0% 0%, rgba(0, 0, 0, 0.90) 0%, transparent 50%),
            radial-gradient(ellipse 80% 80% at 100% 0%, rgba(0, 0, 0, 0.90) 0%, transparent 50%),
            radial-gradient(ellipse 80% 80% at 0% 100%, rgba(0, 0, 0, 0.85) 0%, transparent 50%),
            radial-gradient(ellipse 80% 80% at 100% 100%, rgba(0, 0, 0, 0.85) 0%, transparent 50%)
          `,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Premium Vignette Effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 200px 80px rgba(0, 0, 0, 0.70)",
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />
    </div>
  );
};

export default AnimatedBackdrop;
