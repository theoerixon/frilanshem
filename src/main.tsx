import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Recover from stale lazy-loaded chunks after a new deploy.
// Old index.html (or in-memory SPA state) can reference asset hashes
// that no longer exist, causing "Importing a module script failed".
// Reload once to fetch the fresh asset manifest.
const isChunkLoadError = (msg: unknown) =>
  typeof msg === "string" &&
  (msg.includes("Importing a module script failed") ||
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("error loading dynamically imported module"));

const reloadOnce = () => {
  const key = "__chunk_reload__";
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  window.location.reload();
};

window.addEventListener("error", (e) => {
  if (isChunkLoadError(e?.message)) reloadOnce();
});
window.addEventListener("unhandledrejection", (e) => {
  const reason = e?.reason;
  if (isChunkLoadError(reason?.message ?? reason)) reloadOnce();
});

// Auto-reload when a new service worker takes over
if ("serviceWorker" in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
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
