import { useEffect, useRef, useCallback, useState } from "react";

const BACKGROUND_COLOR = "#030303";
const MOBILE_BREAKPOINT = 768;

const AnimatedBackdrop = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const isVisibleRef = useRef(true);
  const timeRef = useRef(0);
  const [isMobile, setIsMobile] = useState(() => 
    typeof window !== "undefined" ? window.innerWidth < MOBILE_BREAKPOINT : false
  );

  // Draw a single arm with hand
  const drawArm = useCallback((
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    handAngle: number,
    opacity: number,
    isLeftArm: boolean,
    time: number
  ) => {
    const wobble = Math.sin(time * 0.0003) * 5;
    const adjustedEndX = endX + wobble * (isLeftArm ? 1 : -1);
    const adjustedEndY = endY + Math.cos(time * 0.0002) * 3;

    // Create gradient for the arm
    const gradient = ctx.createLinearGradient(startX, startY, adjustedEndX, adjustedEndY);
    gradient.addColorStop(0, `rgba(255, 255, 255, 0)`);
    gradient.addColorStop(0.3, `rgba(255, 255, 255, ${opacity * 0.5})`);
    gradient.addColorStop(0.7, `rgba(255, 255, 255, ${opacity})`);
    gradient.addColorStop(1, `rgba(255, 255, 255, ${opacity * 0.8})`);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Draw forearm (thicker part)
    const armWidth = isMobile ? 40 : 60;
    ctx.beginPath();
    ctx.strokeStyle = gradient;
    ctx.lineWidth = armWidth;
    ctx.filter = "blur(20px)";
    
    // Bezier curve for natural arm shape
    const controlX = (startX + adjustedEndX) / 2;
    const controlY = startY + (isLeftArm ? -30 : -30) + Math.sin(time * 0.00025) * 10;
    
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(controlX, controlY, adjustedEndX, adjustedEndY);
    ctx.stroke();

    // Draw hand (slightly larger blob at the end)
    const handSize = isMobile ? 35 : 50;
    const handGradient = ctx.createRadialGradient(
      adjustedEndX, adjustedEndY, 0,
      adjustedEndX, adjustedEndY, handSize
    );
    handGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 1.2})`);
    handGradient.addColorStop(0.5, `rgba(255, 255, 255, ${opacity * 0.8})`);
    handGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.fillStyle = handGradient;
    ctx.arc(adjustedEndX, adjustedEndY, handSize, 0, Math.PI * 2);
    ctx.fill();

    // Draw fingers as subtle extensions
    const fingerCount = 4;
    const fingerLength = isMobile ? 15 : 25;
    const fingerSpread = 0.15;
    
    for (let i = 0; i < fingerCount; i++) {
      const angle = handAngle + (i - fingerCount / 2 + 0.5) * fingerSpread;
      const fingerEndX = adjustedEndX + Math.cos(angle) * fingerLength;
      const fingerEndY = adjustedEndY + Math.sin(angle) * fingerLength;
      
      const fingerGradient = ctx.createLinearGradient(
        adjustedEndX, adjustedEndY, fingerEndX, fingerEndY
      );
      fingerGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.6})`);
      fingerGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

      ctx.beginPath();
      ctx.strokeStyle = fingerGradient;
      ctx.lineWidth = isMobile ? 8 : 12;
      ctx.moveTo(adjustedEndX, adjustedEndY);
      ctx.lineTo(fingerEndX, fingerEndY);
      ctx.stroke();
    }

    // Draw thumb
    const thumbAngle = handAngle + (isLeftArm ? -0.5 : 0.5);
    const thumbLength = isMobile ? 12 : 20;
    const thumbEndX = adjustedEndX + Math.cos(thumbAngle) * thumbLength;
    const thumbEndY = adjustedEndY + Math.sin(thumbAngle) * thumbLength;
    
    const thumbGradient = ctx.createLinearGradient(
      adjustedEndX, adjustedEndY, thumbEndX, thumbEndY
    );
    thumbGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.6})`);
    thumbGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.strokeStyle = thumbGradient;
    ctx.lineWidth = isMobile ? 10 : 14;
    ctx.moveTo(adjustedEndX, adjustedEndY);
    ctx.lineTo(thumbEndX, thumbEndY);
    ctx.stroke();

    ctx.restore();
  }, [isMobile]);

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

    ctx.save();
    ctx.scale(dpr, dpr);

    timeRef.current += 16;
    const time = timeRef.current;

    // Calculate center point for handshake
    const centerX = width / 2;
    const centerY = height / 2;

    // Opacity pulsing for subtle breathing effect
    const baseOpacity = 0.08;
    const opacityPulse = Math.sin(time * 0.0001) * 0.02;
    const opacity = baseOpacity + opacityPulse;

    // Left arm - coming from bottom-left
    const leftStartX = -width * 0.1;
    const leftStartY = height * 1.1;
    const leftEndX = centerX - (isMobile ? 20 : 30);
    const leftEndY = centerY + Math.sin(time * 0.0002) * 10;
    
    drawArm(
      ctx,
      leftStartX,
      leftStartY,
      leftEndX,
      leftEndY,
      -0.3, // hand angle pointing slightly up-right
      opacity,
      true,
      time
    );

    // Right arm - coming from bottom-right
    const rightStartX = width * 1.1;
    const rightStartY = height * 1.1;
    const rightEndX = centerX + (isMobile ? 20 : 30);
    const rightEndY = centerY + Math.cos(time * 0.0002) * 10;
    
    drawArm(
      ctx,
      rightStartX,
      rightStartY,
      rightEndX,
      rightEndY,
      Math.PI + 0.3, // hand angle pointing slightly up-left
      opacity,
      false,
      time
    );

    // Draw subtle glow at handshake point
    const glowSize = isMobile ? 80 : 120;
    const glowOpacity = 0.05 + Math.sin(time * 0.0003) * 0.02;
    const glowGradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, glowSize
    );
    glowGradient.addColorStop(0, `rgba(255, 255, 255, ${glowOpacity})`);
    glowGradient.addColorStop(0.5, `rgba(255, 255, 255, ${glowOpacity * 0.5})`);
    glowGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.filter = "blur(30px)";
    ctx.fillStyle = glowGradient;
    ctx.arc(centerX, centerY, glowSize, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [drawArm, isMobile]);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
  }, []);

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
    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animate]);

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
