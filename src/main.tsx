import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installChunkErrorHandlers } from "./lib/chunkRecovery";

installChunkErrorHandlers();

// Auto-reload when a NEW service worker takes over an already-controlled page.
// Skip the very first install (no previous controller) — otherwise the page
// double-loads on the user's first visit because clientsClaim fires controllerchange.
if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
}

// Remove loading skeleton after React mounts
const skeleton = document.getElementById("initial-skeleton");
if (skeleton) {
  skeleton.style.opacity = "0";
  skeleton.style.transition = "opacity 0.2s ease-out";
  setTimeout(() => skeleton.remove(), 200);
}

createRoot(document.getElementById("root")!).render(<App />);
