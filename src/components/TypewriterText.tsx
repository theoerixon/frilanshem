import { motion, useInView } from "framer-motion";
import { useRef, forwardRef } from "react";

interface TypewriterTextProps {
  text: string;
  className?: string;
  delay?: number;
  characterDelay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}

const TypewriterText = forwardRef<HTMLElement, TypewriterTextProps>(({
  text,
  className = "",
  delay = 0,
  characterDelay = 0.03,
  as: Component = "span",
}, forwardedRef) => {
  const internalRef = useRef<HTMLElement>(null);
  // Always use internalRef for useInView - this is the ref attached to DOM
  const isInView = useInView(internalRef, { once: true, margin: "-50px" });

  const characters = text.split("");

  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: characterDelay,
        delayChildren: delay,
      },
    },
  };

  const characterVariants = {
    hidden: {
      opacity: 0,
      y: 10,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 500,
        damping: 30,
      },
    },
  };

  // Combine refs properly
  const setRefs = (node: HTMLElement | null) => {
    (internalRef as React.MutableRefObject<HTMLElement | null>).current = node;
    if (typeof forwardedRef === 'function') {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  return (
    <Component
      ref={setRefs as React.Ref<any>}
      className={className}
    >
      <motion.span
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="inline-block"
      >
        {characters.map((char, index) => (
          <motion.span
            key={`${char}-${index}`}
            variants={characterVariants}
            className="inline-block"
            style={{ whiteSpace: char === " " ? "pre" : "normal" }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </motion.span>
    </Component>
  );
});

TypewriterText.displayName = "TypewriterText";

export default TypewriterText;
