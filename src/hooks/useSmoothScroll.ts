import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const HEADER_OFFSET = 24;

const getHeaderHeight = () => {
  const header = document.querySelector("header");
  if (header) {
    return header.getBoundingClientRect().height;
  }
  const rootHeight = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--header-height")
  );
  return Number.isFinite(rootHeight) ? rootHeight : 80;
};

const scrollToElement = (element: HTMLElement, smooth = true) => {
  const headerHeight = getHeaderHeight();
  const yOffset = headerHeight + HEADER_OFFSET;
  const elementTop = element.getBoundingClientRect().top + window.scrollY;
  const targetY = elementTop - yOffset;

  window.scrollTo({
    top: Math.max(0, targetY),
    behavior: smooth ? "smooth" : "auto",
  });
};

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
      scrollToElement(element, smooth);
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
          scrollToElement(element);
          window.history.pushState(null, "", `/#${hashPart}`);
        }
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);
};

export default useSmoothScroll;
