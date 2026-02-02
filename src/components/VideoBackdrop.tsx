import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const VideoBackdrop = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const silhouetteRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLooping, setIsLooping] = useState(false);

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

  // Smooth loop transition - fade out before video ends and fade in at start
  const handleTimeUpdate = useCallback((video: HTMLVideoElement) => {
    if (!video.duration) return;
    
    const timeLeft = video.duration - video.currentTime;
    
    // Start fade out 1.5 seconds before end
    if (timeLeft <= 1.5 && !isLooping) {
      setIsLooping(true);
    }
    
    // Reset after video loops (first 0.5 seconds)
    if (video.currentTime < 0.5 && isLooping) {
      setTimeout(() => setIsLooping(false), 800);
    }
  }, [isLooping]);

  // Smooth playback setup
  const handleVideoLoad = (video: HTMLVideoElement, isMain: boolean) => {
    video.playbackRate = 0.8;
    video.play().catch(() => {});
    
    if (isMain) {
      video.addEventListener('timeupdate', () => handleTimeUpdate(video));
    }
  };

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ backgroundColor: "#0a0a0c" }}
      aria-hidden="true"
    >
      {/* Base gradient mesh layer - heavy blur */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.02 }}
        animate={{ 
          opacity: isLoaded ? (isLooping ? 0.7 : 1) : 0, 
          scale: 1 
        }}
        transition={{ duration: isLooping ? 1.2 : 1.5, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: "blur(60px) saturate(0.5) brightness(0.35)",
            transform: "scale(1.3) translate3d(0, 0, 0)",
            backfaceVisibility: "hidden",
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={(e) => {
            setIsLoaded(true);
            handleVideoLoad(e.currentTarget, true);
          }}
        >
          <source src="/videos/collaboration-backdrop.mov" type="video/mp4" />
        </video>
      </motion.div>

      {/* Silhouette layer - blurred enough to hide faces but show shapes */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: isLoaded ? (isLooping ? 0.5 : 0.75) : 0 
        }}
        transition={{ duration: isLooping ? 1.2 : 1.8, delay: isLooping ? 0 : 0.2, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <video
          ref={silhouetteRef}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            filter: "blur(8px) saturate(0.1) brightness(0.5) contrast(1.2)",
            mixBlendMode: "screen",
            transform: "scale(1.05) translate3d(0, 0, 0)",
            backfaceVisibility: "hidden",
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={(e) => handleVideoLoad(e.currentTarget, false)}
        >
          <source src="/videos/collaboration-backdrop.mov" type="video/mp4" />
        </video>
      </motion.div>

      {/* Radial gradient for depth and face obscuring */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 45%, transparent 10%, rgba(10, 10, 12, 0.5) 50%, rgba(10, 10, 12, 0.9) 100%)
          `,
        }}
      />

      {/* Edge fade for premium finish */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(to right, rgba(10, 10, 12, 0.7) 0%, transparent 20%, transparent 80%, rgba(10, 10, 12, 0.7) 100%),
            linear-gradient(to bottom, rgba(10, 10, 12, 0.6) 0%, transparent 25%, transparent 75%, rgba(10, 10, 12, 0.8) 100%)
          `,
        }}
      />

      {/* Loop transition overlay - smooths the restart */}
      <AnimatePresence>
        {isLooping && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: "#0a0a0c" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          />
        )}
      </AnimatePresence>

      {/* Subtle purple accent glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 50% at 50% 55%, rgba(100, 80, 140, 0.04) 0%, transparent 50%)",
          mixBlendMode: "overlay",
        }}
      />
    </div>
  );
};

export default VideoBackdrop;
