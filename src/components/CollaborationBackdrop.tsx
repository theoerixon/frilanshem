import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import collaborationImage from "@/assets/collaboration-backdrop.jpeg";

const CollaborationBackdrop = () => {
  const [isVisible, setIsVisible] = useState(true);
  const isMobile = useIsMobile();

  // Pause animations when tab is not visible (battery saving)
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ backgroundColor: "#050507" }}
      aria-hidden="true"
    >
      {/* Blurred Background Layer */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        initial={{ opacity: 0, scale: 1.15 }}
        animate={{ opacity: 1, scale: 1.05 }}
        transition={{ 
          duration: 1.5, 
          ease: [0.25, 0.1, 0.25, 1] 
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${collaborationImage})`,
            filter: "blur(20px) brightness(0.3)",
            transform: "scale(1.1)",
          }}
        />
      </motion.div>

      {/* Left Person - sliding in from left */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        initial={{ x: "-25%", opacity: 0 }}
        animate={isVisible ? { x: "0%", opacity: 1 } : { x: "-25%", opacity: 0 }}
        transition={{
          duration: isMobile ? 0 : 1.8,
          delay: 0.3,
          ease: [0.25, 0.1, 0.25, 1],
        }}
        style={{
          clipPath: "polygon(0 0, 52% 0, 52% 100%, 0 100%)",
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${collaborationImage})`,
            filter: isMobile ? "brightness(0.7)" : "brightness(0.75)",
          }}
        />
      </motion.div>

      {/* Right Person - sliding in from right */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        initial={{ x: "25%", opacity: 0 }}
        animate={isVisible ? { x: "0%", opacity: 1 } : { x: "25%", opacity: 0 }}
        transition={{
          duration: isMobile ? 0 : 1.8,
          delay: 0.5,
          ease: [0.25, 0.1, 0.25, 1],
        }}
        style={{
          clipPath: "polygon(48% 0, 100% 0, 100% 100%, 48% 100%)",
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${collaborationImage})`,
            filter: isMobile ? "brightness(0.7)" : "brightness(0.75)",
          }}
        />
      </motion.div>

      {/* Focus Vignette - subtle glow in center */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 1.5 }}
        style={{
          background: `
            radial-gradient(
              ellipse 40% 50% at 50% 55%,
              transparent 0%,
              rgba(5, 5, 7, 0.2) 50%,
              rgba(5, 5, 7, 0.7) 100%
            )
          `,
        }}
      />

      {/* Dark Gradient Overlay - premium depth */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(
              to bottom,
              rgba(5, 5, 7, 0.4) 0%,
              rgba(5, 5, 7, 0.1) 30%,
              rgba(5, 5, 7, 0.1) 60%,
              rgba(5, 5, 7, 0.85) 100%
            )
          `,
        }}
      />

      {/* Subtle Ken Burns zoom effect */}
      {!isMobile && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ scale: 1 }}
          animate={isVisible ? { scale: 1.03 } : { scale: 1 }}
          transition={{
            duration: 25,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
          style={{
            background: "transparent",
          }}
        />
      )}

      {/* Top edge fade for header blend */}
      <div
        className="absolute top-0 left-0 right-0 h-32"
        style={{
          background: "linear-gradient(to bottom, rgba(5, 5, 7, 0.6) 0%, transparent 100%)",
        }}
      />
    </div>
  );
};

export default CollaborationBackdrop;
