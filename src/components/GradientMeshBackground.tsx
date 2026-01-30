import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const blobs = [
  {
    id: 1,
    size: "70%",
    color: "rgba(40, 40, 40, 0.8)",
    initialX: "10%",
    initialY: "10%",
    duration: 45,
  },
  {
    id: 2,
    size: "60%",
    color: "rgba(60, 60, 60, 0.6)",
    initialX: "60%",
    initialY: "20%",
    duration: 50,
  },
  {
    id: 3,
    size: "55%",
    color: "rgba(80, 80, 80, 0.5)",
    initialX: "30%",
    initialY: "60%",
    duration: 55,
  },
  {
    id: 4,
    size: "65%",
    color: "rgba(30, 30, 30, 0.7)",
    initialX: "70%",
    initialY: "70%",
    duration: 40,
  },
];

const GradientMeshBackground = () => {
  const [isVisible, setIsVisible] = useState(true);

  // Pause animation when tab is not visible (battery saving)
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
      style={{ backgroundColor: "#0a0a0c" }}
      aria-hidden="true"
    >
      {blobs.map((blob) => (
        <motion.div
          key={blob.id}
          className="absolute rounded-full will-change-transform"
          style={{
            width: blob.size,
            height: blob.size,
            background: `radial-gradient(circle, ${blob.color} 0%, transparent 70%)`,
            filter: "blur(100px)",
            mixBlendMode: "screen",
            left: blob.initialX,
            top: blob.initialY,
          }}
          animate={
            isVisible
              ? {
                  x: [
                    "0%",
                    `${20 + blob.id * 5}%`,
                    `-${15 + blob.id * 3}%`,
                    `${10 - blob.id * 2}%`,
                    "0%",
                  ],
                  y: [
                    "0%",
                    `-${15 + blob.id * 4}%`,
                    `${20 - blob.id * 3}%`,
                    `-${10 + blob.id * 2}%`,
                    "0%",
                  ],
                  scale: [1, 1.1, 0.95, 1.05, 1],
                  opacity: [0.8, 0.6, 0.9, 0.7, 0.8],
                }
              : {}
          }
          transition={{
            duration: blob.duration,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.25, 0.5, 0.75, 1],
          }}
        />
      ))}
    </div>
  );
};

export default GradientMeshBackground;
