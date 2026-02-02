import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const VideoBackdrop = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const silhouetteRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Pause video when tab is not visible (battery saving)
  useEffect(() => {
    const handleVisibilityChange = () => {
      const videos = [videoRef.current, silhouetteRef.current];
      
      if (document.hidden) {
        videos.forEach(v => v?.pause());
      } else {
        videos.forEach(v => v?.play().catch(() => {}));
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Smooth playback setup
  const handleVideoLoad = (video: HTMLVideoElement) => {
    video.playbackRate = 0.8; // Smooth but not too slow to avoid choppiness
    video.play().catch(() => {});
  };

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ backgroundColor: "#0a0a0c" }}
      aria-hidden="true"
    >
      {/* Base gradient mesh layer - soft blur */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.02 }}
        animate={{ opacity: isLoaded ? 1 : 0, scale: 1 }}
        transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: "blur(50px) saturate(0.5) brightness(0.4)",
            transform: "scale(1.25) translate3d(0, 0, 0)",
            backfaceVisibility: "hidden",
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={(e) => {
            setIsLoaded(true);
            handleVideoLoad(e.currentTarget);
          }}
        >
          <source src="/videos/collaboration-backdrop.mov" type="video/mp4" />
        </video>
      </motion.div>

      {/* Silhouette layer - visible people shapes */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoaded ? 0.85 : 0 }}
        transition={{ duration: 1.8, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          ref={silhouetteRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: "blur(1px) saturate(0.1) brightness(0.55) contrast(1.3)",
            mixBlendMode: "screen",
            transform: "scale(1.01) translate3d(0, 0, 0)",
            backfaceVisibility: "hidden",
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={(e) => handleVideoLoad(e.currentTarget)}
        >
          <source src="/videos/collaboration-backdrop.mov" type="video/mp4" />
        </video>
      </motion.div>

      {/* Subtle radial gradient for depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 100% 80% at 50% 50%, transparent 20%, rgba(10, 10, 12, 0.4) 70%, rgba(10, 10, 12, 0.85) 100%)
          `,
        }}
      />

      {/* Edge fade for premium finish */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(to right, rgba(10, 10, 12, 0.6) 0%, transparent 15%, transparent 85%, rgba(10, 10, 12, 0.6) 100%),
            linear-gradient(to bottom, rgba(10, 10, 12, 0.5) 0%, transparent 20%, transparent 80%, rgba(10, 10, 12, 0.7) 100%)
          `,
        }}
      />

      {/* Subtle purple accent glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 50% at 50% 55%, rgba(100, 80, 140, 0.05) 0%, transparent 50%)",
          mixBlendMode: "overlay",
        }}
      />
    </div>
  );
};

export default VideoBackdrop;
