import { useEffect, useRef, useCallback } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseOpacity: number;
  pulsePhase: number;
  isPulsing: boolean;
  pulseStartTime: number;
}

const DESKTOP_PARTICLE_COUNT = 22;
const MOBILE_PARTICLE_COUNT = 10;
const CONNECTION_DISTANCE = 180;
const PARTICLE_MIN_RADIUS = 2;
const PARTICLE_MAX_RADIUS = 5;
const PARTICLE_SPEED = 0.15;
const PULSE_DURATION = 3000;
const PULSE_INTERVAL = 4000;

const AnimatedBackdrop = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>();
  const isVisibleRef = useRef(true);
  const lastPulseTimeRef = useRef(0);
  const isMobile = useIsMobile();

  const initParticles = useCallback((width: number, height: number) => {
    const count = isMobile ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT;
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * PARTICLE_SPEED * 2,
        vy: (Math.random() - 0.5) * PARTICLE_SPEED * 2,
        radius: PARTICLE_MIN_RADIUS + Math.random() * (PARTICLE_MAX_RADIUS - PARTICLE_MIN_RADIUS),
        baseOpacity: 0.08 + Math.random() * 0.07,
        pulsePhase: Math.random() * Math.PI * 2,
        isPulsing: false,
        pulseStartTime: 0,
      });
    }

    particlesRef.current = particles;
  }, [isMobile]);

  const updateParticles = useCallback((width: number, height: number) => {
    const particles = particlesRef.current;
    const now = Date.now();

    // Trigger random pulse
    if (now - lastPulseTimeRef.current > PULSE_INTERVAL) {
      const randomIndex = Math.floor(Math.random() * particles.length);
      particles[randomIndex].isPulsing = true;
      particles[randomIndex].pulseStartTime = now;
      lastPulseTimeRef.current = now;
    }

    particles.forEach((particle) => {
      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Bounce off edges with smooth deceleration
      if (particle.x < 0 || particle.x > width) {
        particle.vx *= -1;
        particle.x = Math.max(0, Math.min(width, particle.x));
      }
      if (particle.y < 0 || particle.y > height) {
        particle.vy *= -1;
        particle.y = Math.max(0, Math.min(height, particle.y));
      }

      // Update pulse state
      if (particle.isPulsing && now - particle.pulseStartTime > PULSE_DURATION) {
        particle.isPulsing = false;
      }
    });
  }, []);

  const drawConnections = useCallback((ctx: CanvasRenderingContext2D) => {
    const particles = particlesRef.current;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < CONNECTION_DISTANCE) {
          const opacity = (1 - distance / CONNECTION_DISTANCE) * 0.06;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }, []);

  const drawParticles = useCallback((ctx: CanvasRenderingContext2D) => {
    const particles = particlesRef.current;
    const now = Date.now();

    particles.forEach((particle) => {
      let opacity = particle.baseOpacity;
      let glowRadius = 0;

      // Calculate pulse effect
      if (particle.isPulsing) {
        const pulseProgress = (now - particle.pulseStartTime) / PULSE_DURATION;
        const pulseIntensity = Math.sin(pulseProgress * Math.PI);
        opacity += pulseIntensity * 0.15;
        glowRadius = pulseIntensity * 15;
      }

      // Draw glow effect for pulsing particles
      if (glowRadius > 0) {
        const gradient = ctx.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          glowRadius + particle.radius
        );
        gradient.addColorStop(0, `rgba(212, 164, 24, 0.15)`);
        gradient.addColorStop(0.5, `rgba(212, 164, 24, 0.05)`);
        gradient.addColorStop(1, `rgba(212, 164, 24, 0)`);
        ctx.beginPath();
        ctx.fillStyle = gradient;
        ctx.arc(particle.x, particle.y, glowRadius + particle.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw particle
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }, []);

  const animate = useCallback(() => {
    if (!isVisibleRef.current) {
      animationFrameRef.current = requestAnimationFrame(animate);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;

    // Clear canvas
    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, width, height);

    // Update and draw
    updateParticles(width, height);
    drawConnections(ctx);
    drawParticles(ctx);

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [updateParticles, drawConnections, drawParticles]);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
    }

    // Reinitialize particles if needed
    if (particlesRef.current.length === 0) {
      initParticles(rect.width, rect.height);
    }
  }, [initParticles]);

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [handleResize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    initParticles(rect.width, rect.height);
    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initParticles, animate]);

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
        backgroundColor: "#050507"
      }}
      aria-hidden="true"
    />
  );
};

export default AnimatedBackdrop;
