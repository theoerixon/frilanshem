import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installChunkErrorHandlers } from "./lib/chunkRecovery";
import { initVersionCheck } from "./lib/versionCheck";

installChunkErrorHandlers();
initVersionCheck();

// Note: we intentionally do NOT reload on `controllerchange`.
// vite-plugin-pwa uses `skipWaiting + clientsClaim`, which fires
// `controllerchange` whenever a new SW activates. Forcing a reload here
// caused the page to visibly re-load once after the user entered the site.
// New assets are picked up naturally on the next navigation, and
// chunkRecovery.ts handles the rare case where an old chunk 404s.

// Remove loading skeleton after React mounts
const skeleton = document.getElementById("initial-skeleton");
if (skeleton) {
  skeleton.style.opacity = "0";
  skeleton.style.transition = "opacity 0.2s ease-out";
  setTimeout(() => skeleton.remove(), 200);
}

createRoot(document.getElementById("root")!).render(<App />);
