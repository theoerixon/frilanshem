import { useEffect, useState, useRef, useMemo, startTransition, forwardRef } from "react";
import { useScroll, useInView } from "framer-motion";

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
  const isInView = useInView(containerRef, { margin: "-10% 0px -10% 0px" });
  const { scrollY } = useScroll();
  const [elementTop, setElementTop] = useState(0);
  const [windowHeight, setWindowHeight] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Calculate element position and window height
  useEffect(() => {
    if (!containerRef.current) return;

    const updatePosition = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        startTransition(() => {
          setElementTop(rect.top + scrollTop);
          setWindowHeight(window.innerHeight);
        });
      }
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, []);

  // Update scroll progress based on scroll position
  useEffect(() => {
    const unsubscribe = scrollY.on("change", (latest) => {
      const triggerPoint = elementTop - windowHeight * 0.95;
      const progress = Math.max(0, Math.min(1, (latest - triggerPoint) / fullRevealDistance));
      startTransition(() => setScrollProgress(progress));
    });

    return unsubscribe;
  }, [scrollY, elementTop, windowHeight, fullRevealDistance]);

  // Split text into words
  const words = useMemo(() => {
    return text.split(" ").filter((word) => word.length > 0);
  }, [text]);

  const wordsToAnimate = words.length - (startFromWord - 1);

  const renderWords = () => {
    return words.map((word, index) => {
      const wordIndex = index + 1;
      const shouldAnimate = wordIndex >= startFromWord;

      if (!shouldAnimate) {
        return (
          <span
            key={index}
            style={{
              display: "inline-block",
              marginRight: "0.3em",
              opacity: 1,
            }}
          >
            {word}
          </span>
        );
      }

      // Calculate when this word should reveal based on scroll progress
      const wordRevealStart = (index - (startFromWord - 1)) / wordsToAnimate;
      const wordRevealEnd = (index - (startFromWord - 1) + 1) / wordsToAnimate;

      // Calculate smooth opacity transition
      let wordOpacity = initialOpacity;
      if (scrollProgress >= wordRevealEnd) {
        wordOpacity = 1;
      } else if (scrollProgress > wordRevealStart) {
        const wordProgress = (scrollProgress - wordRevealStart) / (wordRevealEnd - wordRevealStart);
        wordOpacity = initialOpacity + (1 - initialOpacity) * wordProgress;
      }

      return (
        <span
          key={index}
          style={{
            display: "inline-block",
            marginRight: "0.3em",
            opacity: wordOpacity,
            transition: `opacity ${fadeDuration}s ${fadeEasing}`,
          }}
        >
          {word}
        </span>
      );
    });
  };

  const innerStyle = {
    textAlign,
    maxWidth: "100%",
    margin: 0,
  };

  const renderInnerElement = () => {
    switch (as) {
      case "h1":
        return <h1 className={className} style={innerStyle}>{renderWords()}</h1>;
      case "h2":
        return <h2 className={className} style={innerStyle}>{renderWords()}</h2>;
      case "h3":
        return <h3 className={className} style={innerStyle}>{renderWords()}</h3>;
      case "h4":
        return <h4 className={className} style={innerStyle}>{renderWords()}</h4>;
      case "h5":
        return <h5 className={className} style={innerStyle}>{renderWords()}</h5>;
      case "h6":
        return <h6 className={className} style={innerStyle}>{renderWords()}</h6>;
      case "span":
        return <span className={className} style={innerStyle}>{renderWords()}</span>;
      case "p":
      default:
        return <p className={className} style={innerStyle}>{renderWords()}</p>;
    }
  };

  return (
    <div
      ref={(node) => {
        // Handle both refs
        (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      }}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: textAlign === "center" ? "center" : textAlign === "right" ? "flex-end" : "flex-start",
      }}
    >
      {renderInnerElement()}
    </div>
  );
});

TextFluxUnveil.displayName = "TextFluxUnveil";

export default TextFluxUnveil;
