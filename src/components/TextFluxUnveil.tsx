import { useEffect, useRef, useMemo, forwardRef, useCallback } from "react";

interface TextFluxUnveilProps {
  text: string;
  className?: string;
  textAlign?: "left" | "center" | "right";
  startFromWord?: number;
  initialOpacity?: number;
  fadeDuration?: number;
  fadeEasing?: "linear" | "ease-in" | "ease-out" | "ease-in-out";
  fullRevealDistance?: number;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span";
}

const TextFluxUnveil = forwardRef<HTMLDivElement, TextFluxUnveilProps>(function TextFluxUnveil({
  text,
  className = "",
  textAlign = "center",
  startFromWord = 1,
  initialOpacity = 0.15,
  fadeDuration = 0.3,
  fadeEasing = "ease-out",
  fullRevealDistance = 200,
  as = "p",
}, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rafId = useRef<number>(0);
  const lastProgress = useRef(-1);

  const words = useMemo(() => text.split(" ").filter((w) => w.length > 0), [text]);
  const wordsToAnimate = words.length - (startFromWord - 1);

  // Direct DOM update — no React state, no re-renders
  const updateOpacities = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const triggerPoint = rect.top + window.scrollY - window.innerHeight * 0.95;
    const scrollY = window.scrollY;
    const progress = Math.max(0, Math.min(1, (scrollY - triggerPoint) / fullRevealDistance));

    // Skip if progress hasn't changed meaningfully
    if (Math.abs(progress - lastProgress.current) < 0.005) return;
    lastProgress.current = progress;

    for (let i = 0; i < words.length; i++) {
      const el = wordRefs.current[i];
      if (!el) continue;

      const wordIndex = i + 1;
      if (wordIndex < startFromWord) continue;

      const ai = i - (startFromWord - 1);
      const revealStart = ai / wordsToAnimate;
      const revealEnd = (ai + 1) / wordsToAnimate;

      let opacity: number;
      if (progress >= revealEnd) {
        opacity = 1;
      } else if (progress > revealStart) {
        const wp = (progress - revealStart) / (revealEnd - revealStart);
        opacity = initialOpacity + (1 - initialOpacity) * wp;
      } else {
        opacity = initialOpacity;
      }

      el.style.opacity = String(opacity);
    }
  }, [fullRevealDistance, initialOpacity, startFromWord, words.length, wordsToAnimate]);

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(updateOpacities);
    };

    // Initial update
    requestAnimationFrame(updateOpacities);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [updateOpacities]);

  const renderWords = () =>
    words.map((word, index) => {
      const shouldAnimate = index + 1 >= startFromWord;
      return (
        <span
          key={index}
          ref={(el) => { wordRefs.current[index] = el; }}
          style={{
            display: "inline-block",
            marginRight: index < words.length - 1 ? "0.3em" : 0,
            opacity: shouldAnimate ? initialOpacity : 1,
            transition: `opacity ${fadeDuration}s ${fadeEasing}`,
            willChange: "opacity",
          }}
        >
          {word}
        </span>
      );
    });

  const innerStyle = { textAlign, maxWidth: "100%", margin: 0 } as const;
  const Tag = as;

  return (
    <div
      ref={(node) => {
        (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: textAlign === "center" ? "center" : textAlign === "right" ? "flex-end" : "flex-start",
      }}
    >
      <Tag className={className} style={innerStyle}>
        {renderWords()}
      </Tag>
    </div>
  );
});

TextFluxUnveil.displayName = "TextFluxUnveil";

export default TextFluxUnveil;
