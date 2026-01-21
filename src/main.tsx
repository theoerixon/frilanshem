import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Remove loading skeleton after React mounts
const skeleton = document.getElementById("initial-skeleton");
if (skeleton) {
  skeleton.style.opacity = "0";
  skeleton.style.transition = "opacity 0.2s ease-out";
  setTimeout(() => skeleton.remove(), 200);
}

createRoot(document.getElementById("root")!).render(<App />);
