import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useEffect, useState } from "react";

const blobs = [
  {
    id: 1,
    size: "80%",
    color: "rgba(45, 45, 55, 0.9)",
    initialX: "5%",
    initialY: "5%",
    duration: 60,
    parallaxFactor: 0.15,
  },
  {
    id: 2,
    size: "65%",
    color: "rgba(70, 65, 80, 0.7)",
    initialX: "55%",
    initialY: "15%",
    duration: 70,
    parallaxFactor: 0.25,
  },
  {
    id: 3,
    size: "60%",
    color: "rgba(55, 50, 65, 0.6)",
    initialX: "25%",
    initialY: "55%",
    duration: 80,
    parallaxFactor: 0.35,
  },
  {
    id: 4,
    size: "70%",
    color: "rgba(35, 35, 45, 0.8)",
    initialX: "65%",
    initialY: "65%",
    duration: 55,
    parallaxFactor: 0.2,
  },
];

interface BlobProps {
  blob: typeof blobs[0];
  isVisible: boolean;
  scrollY: MotionValue<number>;
}

const Blob = ({ blob, isVisible, scrollY }: BlobProps) => {
  const parallaxY = useTransform(
    scrollY,
    [0, 1],
    ["0%", `${blob.parallaxFactor * 100}%`]
  );

  return (
    <motion.div
      className="absolute rounded-full will-change-transform"
      style={{
        width: blob.size,
        height: blob.size,
        background: `radial-gradient(circle, ${blob.color} 0%, transparent 65%)`,
        filter: "blur(120px)",
        mixBlendMode: "screen",
        left: blob.initialX,
        top: blob.initialY,
        y: parallaxY,
      }}
      animate={
        isVisible
          ? {
              x: [
                "0%",
                `${15 + blob.id * 3}%`,
                `-${12 + blob.id * 2}%`,
                `${8 - blob.id}%`,
                "0%",
              ],
              y: [
                "0%",
                `-${12 + blob.id * 3}%`,
                `${16 - blob.id * 2}%`,
                `-${8 + blob.id}%`,
                "0%",
              ],
              scale: [1, 1.08, 0.96, 1.04, 1],
              opacity: [0.85, 0.65, 0.95, 0.75, 0.85],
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
  );
};

const GradientMeshBackground = () => {
  const [isVisible, setIsVisible] = useState(true);
  
  const { scrollYProgress } = useScroll();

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
      style={{ backgroundColor: "#08080a" }}
      aria-hidden="true"
    >
      {blobs.map((blob) => (
        <Blob
          key={blob.id}
          blob={blob}
          isVisible={isVisible}
          scrollY={scrollYProgress}
        />
      ))}
    </div>
  );
};

export default GradientMeshBackground;
