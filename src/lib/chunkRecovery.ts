const CHUNK_RELOAD_KEY = "__frilanshem_chunk_recovery_at__";
const RELOAD_COOLDOWN_MS = 30_000;

const CHUNK_ERROR_PATTERNS = [
  "Importing a module script failed",
  "Failed to fetch dynamically imported module",
  "error loading dynamically imported module",
  "Loading chunk",
  "ChunkLoadError",
];

const getErrorText = (value: unknown) => {
  if (typeof value === "string") return value;
  if (value instanceof Error) return `${value.name} ${value.message}`;
  if (value && typeof value === "object" && "message" in value) {
    return String((value as { message?: unknown }).message ?? "");
  }
  return "";
};

export const isChunkLoadError = (value: unknown) => {
  const text = getErrorText(value);
  return CHUNK_ERROR_PATTERNS.some((pattern) => text.includes(pattern));
};

const recentlyReloaded = () => {
  try {
    const previous = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? 0);
    if (Date.now() - previous < RELOAD_COOLDOWN_MS) return true;
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    return false;
  } catch {
    return false;
  }
};

const clearStaleAppCaches = async () => {
  if ("caches" in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((name) => caches.delete(name)));
  }

  if ("serviceWorker" in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  }
};

export const recoverFromChunkLoadError = async () => {
  if (recentlyReloaded()) return;

  try {
    await clearStaleAppCaches();
  } finally {
    window.location.reload();
  }
};

export const installChunkErrorHandlers = () => {
  window.addEventListener(
    "error",
    (event) => {
      const target = event.target;
      const failedModuleScript = target instanceof HTMLScriptElement && target.type === "module";

      if (failedModuleScript || isChunkLoadError(event.error ?? event.message)) {
        event.preventDefault();
        void recoverFromChunkLoadError();
      }
    },
    true,
  );

  window.addEventListener("unhandledrejection", (event) => {
    if (isChunkLoadError(event.reason)) {
      event.preventDefault();
      void recoverFromChunkLoadError();
    }
  });
};