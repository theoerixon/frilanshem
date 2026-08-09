const CHUNK_RELOAD_KEY = "__frilanshem_chunk_recovery_at__";
const CHUNK_URL_KEY = "__frilanshem_chunk_recovery_url__";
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

const reloadWithCacheBust = () => {
  const next = new URL(window.location.href);
  next.searchParams.set("__frilanshem_refresh", String(Date.now()));
  window.location.replace(next.toString());
};

const paintRecoveryFallback = () => {
  // Never mutate #root directly — React owns those nodes and removing them
  // causes "NotFoundError: The object can not be found here" on the next commit.
  if (document.getElementById("frilanshem-recovery-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "frilanshem-recovery-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647";

  overlay.innerHTML = `
    <div style="min-height:100vh;background:#0F0F10;color:#F5F5F7;display:flex;align-items:center;justify-content:center;padding:24px;font-family:-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif;text-align:center">
      <div style="max-width:420px">
        <div style="width:40px;height:40px;margin:0 auto 18px;border:2px solid rgba(245,245,247,.22);border-top-color:#F5F5F7;border-radius:999px;animation:frilanshem-spin .8s linear infinite"></div>
        <h1 style="font-size:22px;line-height:1.2;margin:0 0 10px;font-weight:650">Hämtar senaste versionen</h1>
        <p style="margin:0 0 20px;color:rgba(245,245,247,.72);line-height:1.5">Sidan uppdateras automatiskt.</p>
        <button type="button" onclick="window.location.replace(window.location.pathname + '?refresh=' + Date.now() + window.location.hash)" style="height:44px;padding:0 18px;border-radius:999px;background:#F5F5F7;color:#0F0F10;font-weight:650">Ladda om</button>
      </div>
    </div>
    <style>@keyframes frilanshem-spin{to{transform:rotate(360deg)}}</style>
  `;

  document.body.appendChild(overlay);
};

const getFailureId = (value?: unknown) => {
  const text = getErrorText(value);
  const match = text.match(/https?:\/\/[^\s)]+|\/assets\/[^\s)]+|\/node_modules\/\.vite\/deps\/[^\s)]+/);
  return match?.[0] ?? text;
};

const recentlyReloaded = (failureId?: string) => {
  try {
    const previous = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? 0);
    const previousUrl = sessionStorage.getItem(CHUNK_URL_KEY) ?? "";
    if (Date.now() - previous < RELOAD_COOLDOWN_MS && previousUrl === String(failureId ?? "")) {
      return true;
    }
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    sessionStorage.setItem(CHUNK_URL_KEY, String(failureId ?? ""));
    return false;
  } catch {
    return false;
  }
};

export const recoverFromChunkLoadError = async (failure?: unknown) => {
  if (recentlyReloaded(getFailureId(failure))) {
    paintRecoveryFallback();
    return;
  }

  try {
    await clearStaleAppCaches();
  } finally {
    reloadWithCacheBust();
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
        void recoverFromChunkLoadError(event.filename || event.error || event.message);
      }
    },
    true,
  );

  window.addEventListener("unhandledrejection", (event) => {
    if (isChunkLoadError(event.reason)) {
      event.preventDefault();
      void recoverFromChunkLoadError(event.reason);
    }
  });
};