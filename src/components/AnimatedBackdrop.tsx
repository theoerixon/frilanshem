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

    // Breathing effect
    const breathe = Math.sin(time * 0.0002) * 5;
    const baseOpacity = 0.12;
    const opacityPulse = Math.sin(time * 0.00015) * 0.03;
    const opacity = baseOpacity + opacityPulse;

    ctx.filter = "blur(25px)";

    // Left hand (palm facing right)
    const leftHandX = centerX - (isMobile ? 25 : 40) + breathe * 0.5;
    const leftHandY = centerY + Math.sin(time * 0.00025) * 3;
    const handSize = isMobile ? 45 : 70;

    // Draw left palm
    const leftPalmGradient = ctx.createRadialGradient(
      leftHandX, leftHandY, 0,
      leftHandX, leftHandY, handSize
    );
    leftPalmGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 1.2})`);
    leftPalmGradient.addColorStop(0.6, `rgba(255, 255, 255, ${opacity * 0.6})`);
    leftPalmGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.fillStyle = leftPalmGradient;
    ctx.ellipse(leftHandX, leftHandY, handSize * 0.8, handSize, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left hand fingers (wrapping around right hand)
    const leftFingerLength = isMobile ? 30 : 50;
    const leftFingerWidth = isMobile ? 12 : 18;
    const leftFingerAngles = [0.2, 0.5, 0.8, 1.1]; // Curved around

    leftFingerAngles.forEach((angle, i) => {
      const fingerStartX = leftHandX + Math.cos(angle) * (handSize * 0.5);
      const fingerStartY = leftHandY + Math.sin(angle) * (handSize * 0.4);
      const curve = Math.sin(time * 0.0003 + i * 0.5) * 2;
      const fingerEndX = fingerStartX + Math.cos(angle + 0.8) * leftFingerLength + curve;
      const fingerEndY = fingerStartY + Math.sin(angle + 0.8) * leftFingerLength;

      const fingerGradient = ctx.createLinearGradient(
        fingerStartX, fingerStartY, fingerEndX, fingerEndY
      );
      fingerGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.8})`);
      fingerGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

      ctx.beginPath();
      ctx.strokeStyle = fingerGradient;
      ctx.lineWidth = leftFingerWidth - i * 1.5;
      ctx.lineCap = "round";
      ctx.moveTo(fingerStartX, fingerStartY);
      ctx.quadraticCurveTo(
        fingerStartX + leftFingerLength * 0.5,
        fingerStartY + leftFingerLength * 0.3,
        fingerEndX,
        fingerEndY
      );
      ctx.stroke();
    });

    // Left thumb (pointing up-right)
    const leftThumbX = leftHandX - handSize * 0.3;
    const leftThumbY = leftHandY - handSize * 0.2;
    const leftThumbEndX = leftThumbX + (isMobile ? 20 : 35);
    const leftThumbEndY = leftThumbY - (isMobile ? 15 : 25);

    const leftThumbGradient = ctx.createLinearGradient(
      leftThumbX, leftThumbY, leftThumbEndX, leftThumbEndY
    );
    leftThumbGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.7})`);
    leftThumbGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.strokeStyle = leftThumbGradient;
    ctx.lineWidth = isMobile ? 14 : 20;
    ctx.lineCap = "round";
    ctx.moveTo(leftThumbX, leftThumbY);
    ctx.lineTo(leftThumbEndX, leftThumbEndY);
    ctx.stroke();

    // Right hand (palm facing left)
    const rightHandX = centerX + (isMobile ? 25 : 40) - breathe * 0.5;
    const rightHandY = centerY + Math.cos(time * 0.00025) * 3;

    // Draw right palm
    const rightPalmGradient = ctx.createRadialGradient(
      rightHandX, rightHandY, 0,
      rightHandX, rightHandY, handSize
    );
    rightPalmGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 1.2})`);
    rightPalmGradient.addColorStop(0.6, `rgba(255, 255, 255, ${opacity * 0.6})`);
    rightPalmGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.fillStyle = rightPalmGradient;
    ctx.ellipse(rightHandX, rightHandY, handSize * 0.8, handSize, 0, 0, Math.PI * 2);
    ctx.fill();

    // Right hand fingers (wrapping around left hand)
    const rightFingerAngles = [Math.PI - 0.2, Math.PI - 0.5, Math.PI - 0.8, Math.PI - 1.1];

    rightFingerAngles.forEach((angle, i) => {
      const fingerStartX = rightHandX + Math.cos(angle) * (handSize * 0.5);
      const fingerStartY = rightHandY + Math.sin(angle) * (handSize * 0.4);
      const curve = Math.sin(time * 0.0003 + i * 0.5 + 1) * 2;
      const fingerEndX = fingerStartX + Math.cos(angle - 0.8) * leftFingerLength + curve;
      const fingerEndY = fingerStartY + Math.sin(angle - 0.8) * leftFingerLength;

      const fingerGradient = ctx.createLinearGradient(
        fingerStartX, fingerStartY, fingerEndX, fingerEndY
      );
      fingerGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.8})`);
      fingerGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

      ctx.beginPath();
      ctx.strokeStyle = fingerGradient;
      ctx.lineWidth = leftFingerWidth - i * 1.5;
      ctx.lineCap = "round";
      ctx.moveTo(fingerStartX, fingerStartY);
      ctx.quadraticCurveTo(
        fingerStartX - leftFingerLength * 0.5,
        fingerStartY + leftFingerLength * 0.3,
        fingerEndX,
        fingerEndY
      );
      ctx.stroke();
    });

    // Right thumb (pointing up-left)
    const rightThumbX = rightHandX + handSize * 0.3;
    const rightThumbY = rightHandY - handSize * 0.2;
    const rightThumbEndX = rightThumbX - (isMobile ? 20 : 35);
    const rightThumbEndY = rightThumbY - (isMobile ? 15 : 25);

    const rightThumbGradient = ctx.createLinearGradient(
      rightThumbX, rightThumbY, rightThumbEndX, rightThumbEndY
    );
    rightThumbGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.7})`);
    rightThumbGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.strokeStyle = rightThumbGradient;
    ctx.lineWidth = isMobile ? 14 : 20;
    ctx.lineCap = "round";
    ctx.moveTo(rightThumbX, rightThumbY);
    ctx.lineTo(rightThumbEndX, rightThumbEndY);
    ctx.stroke();

    // Central glow where hands meet
    const glowSize = isMobile ? 100 : 150;
    const glowOpacity = 0.06 + Math.sin(time * 0.0002) * 0.02;
    const glowGradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, glowSize
    );
    glowGradient.addColorStop(0, `rgba(255, 255, 255, ${glowOpacity})`);
    glowGradient.addColorStop(0.4, `rgba(255, 255, 255, ${glowOpacity * 0.5})`);
    glowGradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

    ctx.beginPath();
    ctx.filter = "blur(40px)";
    ctx.fillStyle = glowGradient;
    ctx.arc(centerX, centerY, glowSize, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [isMobile]);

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
