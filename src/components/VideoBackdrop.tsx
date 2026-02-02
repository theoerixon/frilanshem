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

  // Sync both videos and set smooth playback
  const handleVideoLoad = (video: HTMLVideoElement) => {
    video.playbackRate = 0.75; // Slightly faster for smoother playback
    video.play().catch(() => {});
  };

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ backgroundColor: "#050507" }}
      aria-hidden="true"
    >
      {/* Base video layer - heavy blur for gradient mesh effect */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: isLoaded ? 1 : 0, scale: 1 }}
        transition={{ duration: 1.8, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: "blur(40px) saturate(0.4) brightness(0.3)",
            transform: "scale(1.2) translateZ(0)",
            willChange: "transform",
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

      {/* Silhouette layer - clearer to show people shapes */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoaded ? 0.7 : 0 }}
        transition={{ duration: 2, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          ref={silhouetteRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: "blur(3px) saturate(0.15) brightness(0.4) contrast(1.2)",
            mixBlendMode: "screen",
            transform: "scale(1.02) translateZ(0)",
            willChange: "transform",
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

      {/* Dark gradient overlay for depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 90% 70% at 50% 45%, transparent 0%, rgba(5, 5, 7, 0.5) 60%, rgba(5, 5, 7, 0.95) 100%),
            linear-gradient(to bottom, rgba(5, 5, 7, 0.4) 0%, transparent 25%, transparent 75%, rgba(5, 5, 7, 0.85) 100%)
          `,
        }}
      />

      {/* Subtle color tint */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(90, 70, 120, 0.06) 0%, transparent 60%)",
          mixBlendMode: "overlay",
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(5, 5, 7, 0.5) 100%)",
        }}
      />
    </div>
  );
};

export default VideoBackdrop;
