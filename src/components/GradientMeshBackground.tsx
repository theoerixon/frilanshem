import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useEffect, useState } from "react";

const blobs = [
  {
    id: 1,
    size: "90%",
    color: "rgba(60, 55, 75, 1)",
    initialX: "-5%",
    initialY: "-10%",
    duration: 55,
    parallaxFactor: 0.12,
  },
  {
    id: 2,
    size: "75%",
    color: "rgba(90, 75, 110, 0.85)",
    initialX: "50%",
    initialY: "5%",
    duration: 65,
    parallaxFactor: 0.22,
  },
  {
    id: 3,
    size: "70%",
    color: "rgba(75, 65, 95, 0.75)",
    initialX: "15%",
    initialY: "50%",
    duration: 75,
    parallaxFactor: 0.3,
  },
  {
    id: 4,
    size: "80%",
    color: "rgba(50, 45, 65, 0.9)",
    initialX: "60%",
    initialY: "55%",
    duration: 50,
    parallaxFactor: 0.18,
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
        background: `radial-gradient(circle, ${blob.color} 0%, transparent 60%)`,
        filter: "blur(80px)",
        mixBlendMode: "lighten",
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
              opacity: [0.9, 0.7, 1, 0.8, 0.9],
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
      style={{ backgroundColor: "#050507" }}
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
