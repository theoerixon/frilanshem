import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useMemo } from "react";

// Flash particles for paparazzi scene
const generateFlashParticles = () => {
  const particles = [];
  for (let i = 0; i < 12; i++) {
    particles.push({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 4 + Math.random() * 8,
      delay: Math.random() * 2,
      duration: 0.15 + Math.random() * 0.2,
    });
  }
  return particles;
};

// Scene configurations for different freelancer themes
const scenes = [
  // Scene 1: Paparazzi (Flash photography)
  {
    id: "paparazzi",
    blobs: [
      { id: 1, width: "35%", height: "35%", x: "10%", y: "15%", color: "rgba(100, 95, 115, 0.9)", delay: 0 },
      { id: 2, width: "40%", height: "40%", x: "55%", y: "10%", color: "rgba(120, 115, 140, 0.85)", delay: 0.3 },
      { id: 3, width: "30%", height: "30%", x: "75%", y: "50%", color: "rgba(90, 85, 105, 0.8)", delay: 0.6 },
      { id: 4, width: "38%", height: "38%", x: "20%", y: "55%", color: "rgba(110, 105, 130, 0.75)", delay: 0.9 },
      { id: 5, width: "32%", height: "32%", x: "45%", y: "65%", color: "rgba(95, 90, 110, 0.85)", delay: 1.2 },
      { id: 6, width: "28%", height: "28%", x: "5%", y: "70%", color: "rgba(105, 100, 125, 0.7)", delay: 1.5 },
    ],
    animation: {
      opacity: [0, 0.9, 0.1, 0.85, 0],
      scale: [0.8, 1.1, 0.9, 1.05, 0.8],
    },
    duration: 0.8,
    repeat: true,
  },
  // Scene 2: Painter (Brushstrokes)
  {
    id: "painter",
    blobs: [
      { id: 1, width: "90%", height: "25%", x: "-100%", y: "10%", color: "rgba(80, 70, 95, 0.85)", delay: 0 },
      { id: 2, width: "85%", height: "30%", x: "-100%", y: "35%", color: "rgba(100, 85, 115, 0.75)", delay: 0.4 },
      { id: 3, width: "80%", height: "22%", x: "-100%", y: "60%", color: "rgba(90, 78, 105, 0.8)", delay: 0.8 },
      { id: 4, width: "75%", height: "28%", x: "-100%", y: "75%", color: "rgba(85, 72, 100, 0.7)", delay: 1.2 },
    ],
    animation: {
      x: ["-100%", "110%"],
      opacity: [0, 0.85, 0.85, 0],
    },
    duration: 4,
    repeat: false,
  },
  // Scene 3: People walking (Collaboration)
  {
    id: "people",
    blobs: [
      { id: 1, width: "18%", height: "70%", x: "-20%", y: "15%", color: "rgba(70, 80, 100, 0.8)", delay: 0 },
      { id: 2, width: "15%", height: "65%", x: "-15%", y: "20%", color: "rgba(85, 95, 115, 0.75)", delay: 0.5 },
      { id: 3, width: "20%", height: "72%", x: "-25%", y: "12%", color: "rgba(75, 85, 105, 0.7)", delay: 1 },
      { id: 4, width: "16%", height: "68%", x: "-18%", y: "18%", color: "rgba(80, 90, 110, 0.65)", delay: 1.5 },
      { id: 5, width: "22%", height: "75%", x: "-22%", y: "10%", color: "rgba(72, 82, 102, 0.72)", delay: 2 },
    ],
    animation: {
      x: ["-30%", "120%"],
      opacity: [0, 0.8, 0.8, 0],
    },
    duration: 5,
    repeat: false,
  },
  // Scene 4: Drone (Flying sweeps)
  {
    id: "drone",
    blobs: [
      { id: 1, width: "55%", height: "55%", x: "80%", y: "-30%", color: "rgba(85, 75, 110, 0.85)", delay: 0 },
      { id: 2, width: "45%", height: "45%", x: "70%", y: "-25%", color: "rgba(110, 95, 140, 0.75)", delay: 0.3 },
      { id: 3, width: "35%", height: "35%", x: "90%", y: "-20%", color: "rgba(95, 82, 125, 0.7)", delay: 0.6 },
    ],
    animation: {
      x: ["80%", "30%", "-20%", "-50%"],
      y: ["-30%", "20%", "60%", "100%"],
      opacity: [0, 0.85, 0.8, 0],
      scale: [0.8, 1, 1.1, 0.9],
    },
    duration: 4.5,
    repeat: false,
  },
  // Scene 5: Building (Stacking up)
  {
    id: "building",
    blobs: [
      { id: 1, width: "50%", height: "20%", x: "25%", y: "100%", color: "rgba(75, 70, 85, 0.9)", delay: 0 },
      { id: 2, width: "45%", height: "18%", x: "28%", y: "100%", color: "rgba(95, 88, 105, 0.85)", delay: 0.4 },
      { id: 3, width: "40%", height: "16%", x: "30%", y: "100%", color: "rgba(85, 78, 95, 0.8)", delay: 0.8 },
      { id: 4, width: "35%", height: "14%", x: "33%", y: "100%", color: "rgba(90, 82, 100, 0.75)", delay: 1.2 },
      { id: 5, width: "30%", height: "12%", x: "35%", y: "100%", color: "rgba(80, 72, 92, 0.7)", delay: 1.6 },
    ],
    animation: null, // Uses custom stagger animation
    duration: 4,
    repeat: false,
  },
];

interface SceneBlobProps {
  blob: typeof scenes[0]["blobs"][0];
  sceneAnimation: typeof scenes[0]["animation"];
  duration: number;
  repeat: boolean;
  sceneId: string;
}

const SceneBlob = ({ blob, sceneAnimation, duration, repeat, sceneId }: SceneBlobProps) => {
  // Building scene has custom stagger animation
  if (sceneId === "building") {
    const targetY = 80 - blob.id * 15; // Stack from bottom
    return (
      <motion.div
        className="absolute will-change-transform"
        style={{
          width: blob.width,
          height: blob.height,
          background: `radial-gradient(ellipse, ${blob.color} 0%, transparent 70%)`,
          filter: "blur(60px)",
          mixBlendMode: "lighten",
          left: blob.x,
          borderRadius: "20%",
        }}
        initial={{ y: "100%", opacity: 0 }}
        animate={{ 
          y: `${targetY}%`, 
          opacity: [0, 0.85, 0.9, 0.85],
        }}
        transition={{
          duration: 1.2,
          delay: blob.delay,
          ease: [0.25, 0.1, 0.25, 1],
        }}
      />
    );
  }

  // Paparazzi has rapid flash pulses
  if (sceneId === "paparazzi") {
    return (
      <motion.div
        className="absolute rounded-full will-change-transform"
        style={{
          width: blob.width,
          height: blob.height,
          background: `radial-gradient(circle, ${blob.color} 0%, transparent 60%)`,
          filter: "blur(70px)",
          mixBlendMode: "lighten",
          left: blob.x,
          top: blob.y,
        }}
        animate={sceneAnimation}
        transition={{
          duration: duration,
          delay: blob.delay,
          repeat: repeat ? Infinity : 0,
          repeatType: "loop",
          ease: "easeInOut",
        }}
      />
    );
  }

  // Default animation for other scenes
  return (
    <motion.div
      className="absolute will-change-transform"
      style={{
        width: blob.width,
        height: blob.height,
        background: `radial-gradient(${sceneId === "painter" ? "ellipse" : "circle"}, ${blob.color} 0%, transparent 65%)`,
        filter: "blur(70px)",
        mixBlendMode: "lighten",
        top: blob.y,
        borderRadius: sceneId === "painter" ? "50% 50% 50% 50% / 30% 30% 70% 70%" : "50%",
      }}
      initial={{ x: blob.x, opacity: 0 }}
      animate={sceneAnimation}
      transition={{
        duration: duration,
        delay: blob.delay,
        ease: sceneId === "drone" ? [0.4, 0, 0.2, 1] : "easeInOut",
      }}
    />
  );
};

// Flash particle component
const FlashParticle = ({ particle }: { particle: ReturnType<typeof generateFlashParticles>[0] }) => {
  return (
    <motion.div
      className="absolute rounded-full will-change-transform"
      style={{
        width: particle.size,
        height: particle.size,
        left: `${particle.x}%`,
        top: `${particle.y}%`,
        background: "radial-gradient(circle, rgba(255, 255, 255, 0.95) 0%, rgba(200, 195, 220, 0.6) 40%, transparent 70%)",
        boxShadow: "0 0 20px 8px rgba(255, 255, 255, 0.4), 0 0 40px 16px rgba(180, 175, 200, 0.2)",
      }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0.3, 1.5, 0.5],
      }}
      transition={{
        duration: particle.duration,
        delay: particle.delay,
        repeat: Infinity,
        repeatDelay: 0.8 + Math.random() * 1.2,
        ease: "easeOut",
      }}
    />
  );
};

const GradientMeshBackground = () => {
  const [currentScene, setCurrentScene] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  
  // Memoize flash particles so they don't regenerate on every render
  const flashParticles = useMemo(() => generateFlashParticles(), []);

  // Scene cycling every 5 seconds
  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(() => {
      setCurrentScene((prev) => (prev + 1) % scenes.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isVisible]);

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

  const activeScene = scenes[currentScene];

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ backgroundColor: "#050507" }}
      aria-hidden="true"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScene.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1, ease: "easeInOut" }}
        >
          {/* Flash particles for paparazzi scene */}
          {activeScene.id === "paparazzi" && flashParticles.map((particle) => (
            <FlashParticle key={`flash-${particle.id}`} particle={particle} />
          ))}
          
          {activeScene.blobs.map((blob) => (
            <SceneBlob
              key={`${activeScene.id}-${blob.id}`}
              blob={blob}
              sceneAnimation={activeScene.animation}
              duration={activeScene.duration}
              repeat={activeScene.repeat}
              sceneId={activeScene.id}
            />
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default GradientMeshBackground;
