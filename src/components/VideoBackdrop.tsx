import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const VideoBackdrop = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  // Pause video when tab is not visible (battery saving)
  useEffect(() => {
    const handleVisibilityChange = () => {
      const visible = !document.hidden;
      setIsVisible(visible);
      
      if (videoRef.current) {
        if (visible) {
          videoRef.current.play().catch(() => {});
        } else {
          videoRef.current.pause();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Set slow playback rate
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.5; // Half speed for smooth, slow effect
    }
  }, [isLoaded]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ backgroundColor: "#050507" }}
      aria-hidden="true"
    >
      {/* Video layer with blur and dark treatment */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: isLoaded ? 1 : 0, scale: 1 }}
        transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          style={{
            filter: "blur(30px) saturate(0.3) brightness(0.25)",
            transform: "scale(1.15)", // Compensate for blur edge artifacts
          }}
          autoPlay
          muted
          loop
          playsInline
          onLoadedData={() => setIsLoaded(true)}
        >
          <source src="/videos/collaboration-backdrop.mov" type="video/mp4" />
        </video>
      </motion.div>

      {/* Silhouette layer - less blur to show people shapes */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoaded ? 1 : 0 }}
        transition={{ duration: 2.5, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          style={{
            filter: "blur(8px) saturate(0.2) brightness(0.35) contrast(1.1)",
            mixBlendMode: "lighten",
            transform: "scale(1.05)",
          }}
          autoPlay
          muted
          loop
          playsInline
          // Sync with main video
          onLoadedData={(e) => {
            const video = e.currentTarget;
            video.playbackRate = 0.5;
          }}
        >
          <source src="/videos/collaboration-backdrop.mov" type="video/mp4" />
        </video>
      </motion.div>

      {/* Dark gradient overlay for depth and premium feel */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 40%, transparent 0%, rgba(5, 5, 7, 0.4) 50%, rgba(5, 5, 7, 0.9) 100%),
            linear-gradient(to bottom, rgba(5, 5, 7, 0.3) 0%, transparent 30%, transparent 70%, rgba(5, 5, 7, 0.8) 100%)
          `,
        }}
      />

      {/* Subtle purple/blue tint to match site aesthetic */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, rgba(100, 80, 140, 0.08) 0%, transparent 70%)",
          mixBlendMode: "overlay",
        }}
      />

      {/* Vignette for focus */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 30%, rgba(5, 5, 7, 0.6) 100%)",
        }}
      />
    </div>
  );
};

export default VideoBackdrop;
