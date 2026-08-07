import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Scrolls to a hash target. Sections on the homepage are lazy-loaded, so the
 * element may not exist yet on first paint — we retry for a short while.
 */
const scrollToHash = (hashPart: string, smooth = true) => {
  let attempts = 0;
  const maxAttempts = 40; // ~4s

  const tryScroll = () => {
    const element = document.getElementById(hashPart);
    if (element) {
      element.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
        block: "start",
      });
      return;
    }
    if (attempts++ < maxAttempts) {
      window.setTimeout(tryScroll, 100);
    }
  };

  tryScroll();
};

export const useSmoothScroll = () => {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const hashPart = decodeURIComponent(hash.replace(/^#/, ""));
    if (!hashPart) return;
    scrollToHash(hashPart);
  }, [hash, pathname]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a[href^="/#"]') || target.closest('a[href^="#"]');

      if (anchor) {
        const href = anchor.getAttribute("href");
        if (!href) return;

        const hashPart = href.includes("/#") ? href.split("/#")[1] : href.substring(1);
        if (!hashPart) return;

        const element = document.getElementById(hashPart);
        if (element) {
          e.preventDefault();
          element.scrollIntoView({ behavior: "smooth", block: "start" });
          window.history.pushState(null, "", `/#${hashPart}`);
        }
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);
};

export default useSmoothScroll;
