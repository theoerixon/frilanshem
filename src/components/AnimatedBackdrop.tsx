import { useEffect, useRef, useState } from "react";

const AnimatedBackdrop = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleCanPlay = () => {
      video.playbackRate = 0.35;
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
    <div className="fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Fallback background while video loads */}
      <div 
        className={`absolute inset-0 bg-[#030303] transition-opacity duration-1000 ${
          isLoaded ? "opacity-0" : "opacity-100"
        }`}
        style={{ zIndex: 0 }}
      />

      {/* Video Layer */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        style={{ zIndex: 1 }}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      >
        <source src="/videos/backdrop.mp4" type="video/mp4" />
      </video>

      {/* Primary Dark Gradient Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 2,
          background: `radial-gradient(ellipse at center, 
            transparent 0%, 
            rgba(0, 0, 0, 0.4) 40%, 
            rgba(0, 0, 0, 0.75) 100%)`,
        }}
      />

      {/* Animated Mesh Blobs */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 3 }}>
        {/* Top-left blob */}
        <div
          className="absolute w-[600px] h-[600px] rounded-full animate-pulse-slow"
          style={{
            top: "-15%",
            left: "-10%",
            background: `radial-gradient(circle, 
              rgba(0, 0, 0, 0.6) 0%, 
              transparent 70%)`,
            mixBlendMode: "multiply",
            filter: "blur(60px)",
          }}
        />
        
        {/* Bottom-right blob */}
        <div
          className="absolute w-[500px] h-[500px] rounded-full animate-pulse-slow-delayed"
          style={{
            bottom: "-10%",
            right: "-5%",
            background: `radial-gradient(circle, 
              rgba(0, 0, 0, 0.5) 0%, 
              transparent 70%)`,
            mixBlendMode: "multiply",
            filter: "blur(50px)",
          }}
        />

        {/* Center-bottom blob */}
        <div
          className="absolute w-[400px] h-[400px] rounded-full animate-pulse-slow"
          style={{
            bottom: "5%",
            left: "30%",
            background: `radial-gradient(circle, 
              rgba(0, 0, 0, 0.4) 0%, 
              transparent 70%)`,
            mixBlendMode: "multiply",
            filter: "blur(40px)",
          }}
        />
      </div>

      {/* Vignette Effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 4,
          boxShadow: "inset 0 0 200px 50px rgba(0, 0, 0, 0.8)",
        }}
      />

      {/* Subtle Film Grain (optional - uncomment for more texture) */}
      {/* <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          zIndex: 5,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      /> */}
    </div>
  );
};

export default AnimatedBackdrop;
