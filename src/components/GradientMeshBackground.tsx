import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

// Scene configurations for different freelancer themes
const scenes = [
  // Scene 1: Paparazzi (Flash photography) - Bright flashes
  {
    id: "paparazzi",
    blobs: [
      { id: 1, width: "50%", height: "50%", x: "5%", y: "5%", color: "rgba(180, 170, 210, 1)", delay: 0 },
      { id: 2, width: "55%", height: "55%", x: "45%", y: "0%", color: "rgba(200, 190, 230, 1)", delay: 0.15 },
      { id: 3, width: "45%", height: "45%", x: "65%", y: "40%", color: "rgba(170, 160, 200, 1)", delay: 0.3 },
      { id: 4, width: "52%", height: "52%", x: "10%", y: "45%", color: "rgba(190, 180, 220, 1)", delay: 0.45 },
      { id: 5, width: "48%", height: "48%", x: "35%", y: "55%", color: "rgba(175, 165, 205, 1)", delay: 0.6 },
      { id: 6, width: "42%", height: "42%", x: "-5%", y: "60%", color: "rgba(185, 175, 215, 1)", delay: 0.75 },
    ],
    animation: {
      opacity: [0, 1, 0.1, 1, 0],
      scale: [0.6, 1.3, 0.8, 1.2, 0.6],
    },
    duration: 0.5,
    repeat: true,
  },
  // Scene 2: Painter (Brushstrokes) - Bold sweeping strokes
  {
    id: "painter",
    blobs: [
      { id: 1, width: "110%", height: "35%", x: "-100%", y: "0%", color: "rgba(160, 130, 200, 1)", delay: 0 },
      { id: 2, width: "105%", height: "40%", x: "-100%", y: "25%", color: "rgba(180, 150, 220, 1)", delay: 0.25 },
      { id: 3, width: "100%", height: "32%", x: "-100%", y: "50%", color: "rgba(170, 140, 210, 1)", delay: 0.5 },
      { id: 4, width: "95%", height: "38%", x: "-100%", y: "68%", color: "rgba(165, 135, 205, 1)", delay: 0.75 },
    ],
    animation: {
      x: ["-100%", "110%"],
      opacity: [0, 1, 1, 0],
    },
    duration: 3,
    repeat: false,
  },
  // Scene 3: People walking (Collaboration) - Prominent silhouettes
  {
    id: "people",
    blobs: [
      { id: 1, width: "28%", height: "90%", x: "-30%", y: "5%", color: "rgba(140, 160, 200, 1)", delay: 0 },
      { id: 2, width: "24%", height: "85%", x: "-25%", y: "10%", color: "rgba(160, 180, 220, 1)", delay: 0.35 },
      { id: 3, width: "30%", height: "92%", x: "-35%", y: "3%", color: "rgba(150, 170, 210, 1)", delay: 0.7 },
      { id: 4, width: "26%", height: "88%", x: "-28%", y: "7%", color: "rgba(155, 175, 215, 1)", delay: 1.05 },
      { id: 5, width: "32%", height: "95%", x: "-32%", y: "0%", color: "rgba(135, 155, 195, 1)", delay: 1.4 },
    ],
    animation: {
      x: ["-40%", "130%"],
      opacity: [0, 1, 1, 0],
    },
    duration: 4,
    repeat: false,
  },
  // Scene 4: Drone (Flying sweeps) - Dramatic flight path
  {
    id: "drone",
    blobs: [
      { id: 1, width: "70%", height: "70%", x: "90%", y: "-40%", color: "rgba(165, 140, 210, 1)", delay: 0 },
      { id: 2, width: "60%", height: "60%", x: "80%", y: "-35%", color: "rgba(190, 165, 235, 1)", delay: 0.15 },
      { id: 3, width: "50%", height: "50%", x: "100%", y: "-30%", color: "rgba(175, 150, 220, 1)", delay: 0.3 },
    ],
    animation: {
      x: ["90%", "40%", "-10%", "-40%"],
      y: ["-40%", "20%", "60%", "110%"],
      opacity: [0, 1, 1, 0],
      scale: [0.7, 1.1, 1.2, 0.8],
    },
    duration: 3.5,
    repeat: false,
  },
  // Scene 5: Building (Stacking up) - Strong block presence
  {
    id: "building",
    blobs: [
      { id: 1, width: "65%", height: "28%", x: "18%", y: "100%", color: "rgba(150, 140, 180, 1)", delay: 0 },
      { id: 2, width: "60%", height: "26%", x: "20%", y: "100%", color: "rgba(170, 158, 200, 1)", delay: 0.25 },
      { id: 3, width: "55%", height: "24%", x: "23%", y: "100%", color: "rgba(160, 148, 190, 1)", delay: 0.5 },
      { id: 4, width: "50%", height: "22%", x: "25%", y: "100%", color: "rgba(165, 152, 195, 1)", delay: 0.75 },
      { id: 5, width: "45%", height: "20%", x: "28%", y: "100%", color: "rgba(155, 142, 185, 1)", delay: 1.0 },
    ],
    animation: null,
    duration: 3,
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
    const targetY = 75 - blob.id * 16;
    return (
      <motion.div
        className="absolute will-change-transform"
        style={{
          width: blob.width,
          height: blob.height,
          background: `radial-gradient(ellipse, ${blob.color} 0%, transparent 60%)`,
          filter: "blur(35px)",
          mixBlendMode: "lighten",
          left: blob.x,
          borderRadius: "15%",
        }}
        initial={{ y: "100%", opacity: 0 }}
        animate={{ 
          y: `${targetY}%`, 
          opacity: [0, 1, 1, 1],
        }}
        transition={{
          duration: 0.8,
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
          background: `radial-gradient(circle, ${blob.color} 0%, transparent 50%)`,
          filter: "blur(30px)",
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
        background: `radial-gradient(${sceneId === "painter" ? "ellipse" : "circle"}, ${blob.color} 0%, transparent 55%)`,
        filter: "blur(35px)",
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
      <AnimatePresence mode="sync">
        <motion.div
          key={activeScene.id}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ 
            duration: 1.8, 
            ease: [0.25, 0.1, 0.25, 1],
            opacity: { duration: 2 }
          }}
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
