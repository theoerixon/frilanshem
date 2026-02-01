import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

// Scene configurations for different freelancer themes
const scenes = [
  // Scene 1: Paparazzi (Flash photography) - More visible with higher opacity and brighter colors
  {
    id: "paparazzi",
    blobs: [
      { id: 1, width: "45%", height: "45%", x: "5%", y: "10%", color: "rgba(140, 130, 170, 1)", delay: 0 },
      { id: 2, width: "50%", height: "50%", x: "50%", y: "5%", color: "rgba(160, 150, 190, 0.95)", delay: 0.2 },
      { id: 3, width: "40%", height: "40%", x: "70%", y: "45%", color: "rgba(130, 120, 160, 0.9)", delay: 0.4 },
      { id: 4, width: "48%", height: "48%", x: "15%", y: "50%", color: "rgba(150, 140, 180, 0.95)", delay: 0.6 },
      { id: 5, width: "42%", height: "42%", x: "40%", y: "60%", color: "rgba(135, 125, 165, 1)", delay: 0.8 },
      { id: 6, width: "38%", height: "38%", x: "0%", y: "65%", color: "rgba(145, 135, 175, 0.9)", delay: 1.0 },
    ],
    animation: {
      opacity: [0, 1, 0.15, 1, 0],
      scale: [0.7, 1.2, 0.85, 1.15, 0.7],
    },
    duration: 0.6,
    repeat: true,
  },
  // Scene 2: Painter (Brushstrokes) - Bolder colors and higher opacity
  {
    id: "painter",
    blobs: [
      { id: 1, width: "100%", height: "30%", x: "-100%", y: "5%", color: "rgba(120, 100, 150, 1)", delay: 0 },
      { id: 2, width: "95%", height: "35%", x: "-100%", y: "30%", color: "rgba(140, 115, 170, 0.95)", delay: 0.3 },
      { id: 3, width: "90%", height: "28%", x: "-100%", y: "55%", color: "rgba(130, 105, 160, 0.9)", delay: 0.6 },
      { id: 4, width: "85%", height: "32%", x: "-100%", y: "72%", color: "rgba(125, 100, 155, 0.95)", delay: 0.9 },
    ],
    animation: {
      x: ["-100%", "110%"],
      opacity: [0, 1, 1, 0],
    },
    duration: 3.5,
    repeat: false,
  },
  // Scene 3: People walking (Collaboration) - More prominent silhouettes
  {
    id: "people",
    blobs: [
      { id: 1, width: "22%", height: "80%", x: "-25%", y: "10%", color: "rgba(100, 115, 150, 0.95)", delay: 0 },
      { id: 2, width: "18%", height: "75%", x: "-20%", y: "15%", color: "rgba(115, 130, 165, 0.9)", delay: 0.4 },
      { id: 3, width: "25%", height: "82%", x: "-30%", y: "8%", color: "rgba(105, 120, 155, 0.95)", delay: 0.8 },
      { id: 4, width: "20%", height: "78%", x: "-22%", y: "12%", color: "rgba(110, 125, 160, 0.9)", delay: 1.2 },
      { id: 5, width: "28%", height: "85%", x: "-28%", y: "5%", color: "rgba(95, 110, 145, 1)", delay: 1.6 },
    ],
    animation: {
      x: ["-35%", "125%"],
      opacity: [0, 1, 1, 0],
    },
    duration: 4.5,
    repeat: false,
  },
  // Scene 4: Drone (Flying sweeps) - Larger and more vibrant
  {
    id: "drone",
    blobs: [
      { id: 1, width: "65%", height: "65%", x: "85%", y: "-35%", color: "rgba(125, 105, 160, 1)", delay: 0 },
      { id: 2, width: "55%", height: "55%", x: "75%", y: "-30%", color: "rgba(150, 125, 190, 0.95)", delay: 0.2 },
      { id: 3, width: "45%", height: "45%", x: "95%", y: "-25%", color: "rgba(135, 112, 175, 0.9)", delay: 0.4 },
    ],
    animation: {
      x: ["85%", "35%", "-15%", "-45%"],
      y: ["-35%", "25%", "65%", "105%"],
      opacity: [0, 1, 0.95, 0],
      scale: [0.75, 1.05, 1.15, 0.85],
    },
    duration: 4,
    repeat: false,
  },
  // Scene 5: Building (Stacking up) - Stronger presence
  {
    id: "building",
    blobs: [
      { id: 1, width: "60%", height: "24%", x: "20%", y: "100%", color: "rgba(110, 100, 130, 1)", delay: 0 },
      { id: 2, width: "55%", height: "22%", x: "23%", y: "100%", color: "rgba(130, 118, 150, 0.95)", delay: 0.3 },
      { id: 3, width: "50%", height: "20%", x: "25%", y: "100%", color: "rgba(120, 108, 140, 0.95)", delay: 0.6 },
      { id: 4, width: "45%", height: "18%", x: "28%", y: "100%", color: "rgba(125, 112, 145, 0.9)", delay: 0.9 },
      { id: 5, width: "40%", height: "16%", x: "30%", y: "100%", color: "rgba(115, 102, 135, 1)", delay: 1.2 },
    ],
    animation: null, // Uses custom stagger animation
    duration: 3.5,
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
          background: `radial-gradient(ellipse, ${blob.color} 0%, transparent 65%)`,
          filter: "blur(45px)",
          mixBlendMode: "lighten",
          left: blob.x,
          borderRadius: "20%",
        }}
        initial={{ y: "100%", opacity: 0 }}
        animate={{ 
          y: `${targetY}%`, 
          opacity: [0, 1, 1, 0.95],
        }}
        transition={{
          duration: 1,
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
          background: `radial-gradient(circle, ${blob.color} 0%, transparent 55%)`,
          filter: "blur(50px)",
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
        background: `radial-gradient(${sceneId === "painter" ? "ellipse" : "circle"}, ${blob.color} 0%, transparent 60%)`,
        filter: "blur(50px)",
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

const GradientMeshBackground = () => {
  const [currentScene, setCurrentScene] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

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
