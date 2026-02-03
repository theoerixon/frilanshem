import { useEffect, useRef, useCallback, useState } from "react";

interface MeshBlob {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  radius: number;
  opacity: number;
  speedX: number;
  speedY: number;
  phaseX: number;
  phaseY: number;
  wobbleX: number;
  wobbleY: number;
}

const DESKTOP_BLOB_COUNT = 5;
const MOBILE_BLOB_COUNT = 3;
const BACKGROUND_COLOR = "#030303";
const MOBILE_BREAKPOINT = 768;

const AnimatedBackdrop = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blobsRef = useRef<MeshBlob[]>([]);
  const animationFrameRef = useRef<number>();
  const isVisibleRef = useRef(true);
  const timeRef = useRef(0);
  const [isMobile, setIsMobile] = useState(() => 
    typeof window !== "undefined" ? window.innerWidth < MOBILE_BREAKPOINT : false
  );

  const initBlobs = useCallback((width: number, height: number) => {
    const count = isMobile ? MOBILE_BLOB_COUNT : DESKTOP_BLOB_COUNT;
    const blobs: MeshBlob[] = [];
    const minDimension = Math.min(width, height);

    // Predefined positions for balanced distribution
    const positions = [
      { x: 0.2, y: 0.3 },
      { x: 0.7, y: 0.2 },
      { x: 0.5, y: 0.6 },
      { x: 0.15, y: 0.8 },
      { x: 0.85, y: 0.7 },
    ];

    for (let i = 0; i < count; i++) {
      const pos = positions[i % positions.length];
      blobs.push({
        baseX: pos.x,
        baseY: pos.y,
        x: pos.x,
        y: pos.y,
        radius: (0.3 + Math.random() * 0.2) * minDimension,
        opacity: 0.08 + Math.random() * 0.10,
        speedX: 0.0002 + Math.random() * 0.0003,
        speedY: 0.0002 + Math.random() * 0.0003,
        phaseX: Math.random() * Math.PI * 2,
        phaseY: Math.random() * Math.PI * 2,
        wobbleX: 0.05 + Math.random() * 0.1,
        wobbleY: 0.05 + Math.random() * 0.1,
      });
    }

    blobsRef.current = blobs;
  }, [isMobile]);

  const updateBlobs = useCallback((deltaTime: number) => {
    const blobs = blobsRef.current;
    timeRef.current += deltaTime;
    const t = timeRef.current;

    blobs.forEach((blob) => {
      // Sinusoidal movement for smooth, organic motion
      blob.x = blob.baseX + Math.sin(t * blob.speedX + blob.phaseX) * blob.wobbleX;
      blob.y = blob.baseY + Math.cos(t * blob.speedY + blob.phaseY) * blob.wobbleY;
    });
  }, []);

  const drawBlobs = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const blobs = blobsRef.current;

    blobs.forEach((blob) => {
      const centerX = blob.x * width;
      const centerY = blob.y * height;
      
      // Create radial gradient for soft, blurred edges
      const gradient = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        blob.radius
      );
      
      // White center fading to transparent edge
      gradient.addColorStop(0, `rgba(255, 255, 255, ${blob.opacity})`);
      gradient.addColorStop(0.4, `rgba(255, 255, 255, ${blob.opacity * 0.6})`);
      gradient.addColorStop(0.7, `rgba(255, 255, 255, ${blob.opacity * 0.2})`);
      gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.beginPath();
      ctx.fillStyle = gradient;
      ctx.arc(centerX, centerY, blob.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }, []);

  const animate = useCallback((currentTime: number) => {
    if (!isVisibleRef.current) {
      animationFrameRef.current = requestAnimationFrame(animate);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    // Clear canvas with deep black
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update and draw blobs
    updateBlobs(16); // Approximate 60fps delta
    
    ctx.save();
    ctx.scale(dpr, dpr);
    drawBlobs(ctx, width, height);
    ctx.restore();

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [updateBlobs, drawBlobs]);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    // Reinitialize blobs with new dimensions
    initBlobs(rect.width, rect.height);
  }, [initBlobs]);

  useEffect(() => {
    const handleMobileChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("resize", handleMobileChange);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("resize", handleMobileChange);
    };
  }, [handleResize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    initBlobs(rect.width, rect.height);
    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initBlobs, animate]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      isVisibleRef.current = !document.hidden;
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ 
        width: "100%", 
        height: "100%",
        backgroundColor: BACKGROUND_COLOR
      }}
      aria-hidden="true"
    />
  );
};

export default AnimatedBackdrop;
