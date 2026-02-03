import { useEffect, useRef, useState } from "react";

const AnimatedBackdrop = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleCanPlay = () => {
      video.playbackRate = 0.5; // Slightly faster for smoother playback
      setIsLoaded(true);
    };

    video.addEventListener("canplaythrough", handleCanPlay);

    return () => {
      video.removeEventListener("canplaythrough", handleCanPlay);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div 
      className="fixed inset-0 z-0 overflow-hidden" 
      aria-hidden="true"
      style={{ contain: "strict" }}
    >
      {/* Fallback background while video loads */}
      <div 
        className={`absolute inset-0 bg-[#030303] transition-opacity duration-1000 ${
          isLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      />

      {/* Video Layer - GPU accelerated */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        style={{ 
          willChange: "transform",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
        }}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      >
        <source src="/videos/backdrop.mp4" type="video/mp4" />
      </video>

      {/* Primary Dark Gradient Overlay - Static, no blur */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, 
            transparent 0%, 
            rgba(0, 0, 0, 0.5) 50%, 
            rgba(0, 0, 0, 0.85) 100%)`,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Simplified Mesh Overlay - No blur, using opacity gradients */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 0% 0%, rgba(0,0,0,0.7) 0%, transparent 50%),
            radial-gradient(ellipse at 100% 100%, rgba(0,0,0,0.6) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.5) 0%, transparent 40%)
          `,
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Vignette Effect - Static */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 200px 80px rgba(0, 0, 0, 0.85)",
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />
    </div>
  );
};

export default AnimatedBackdrop;
