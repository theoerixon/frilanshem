/**
 * Automatic version check.
 *
 * Detects when a new deploy is live and silently reloads the page so users
 * never see a stale UI after reopening Chrome / iOS Safari (bfcache) or
 * switching back to the tab. Runs only in production and never in the
 * Lovable preview/iframe.
 */

const STORAGE_KEY = "__frilanshem_last_reload__";
const MIN_RELOAD_INTERVAL_MS = 30_000;

function isPreviewHost(): boolean {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return (
    host.startsWith("id-preview--") ||
    host.startsWith("preview--") ||
    host === "lovableproject.com" ||
    host.endsWith(".lovableproject.com") ||
    host === "lovableproject-dev.com" ||
    host.endsWith(".lovableproject-dev.com") ||
    host === "beta.lovable.dev" ||
    host.endsWith(".beta.lovable.dev") ||
    host === "localhost" ||
    host === "127.0.0.1"
  );
}

function shouldRun(): boolean {
  if (typeof window === "undefined") return false;
  if (!import.meta.env.PROD) return false;
  if (window.self !== window.top) return false; // iframe
  if (isPreviewHost()) return false;
  return true;
}

/** Extract the hashed main entry filename from HTML text. */
function extractEntryHash(html: string): string | null {
  // Vite injects <script type="module" crossorigin src="/assets/index-XXXX.js">
  const match = html.match(/\/assets\/[^"'\s]+\.js/);
  return match ? match[0] : null;
}

function currentEntryHash(): string | null {
  const scripts = document.querySelectorAll<HTMLScriptElement>(
    'script[type="module"][src*="/assets/"]',
  );
  for (const s of Array.from(scripts)) {
    const src = s.getAttribute("src") || "";
    const m = src.match(/\/assets\/[^"'\s?]+\.js/);
    if (m) return m[0];
  }
  return null;
}

async function clearBrowserCaches(): Promise<void> {
  if ("caches" in window) {
    try {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n)));
    } catch {
      /* ignore */
    }
  }
}

async function unregisterLegacyServiceWorkers(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;

  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  } catch {
    /* ignore */
  }
}

async function checkForUpdate(): Promise<void> {
  try {
    const res = await fetch("/?_v=" + Date.now(), {
      cache: "no-store",
      credentials: "same-origin",
      headers: { "Cache-Control": "no-cache", Pragma: "no-cache" },
    });
    if (!res.ok) return;
    const html = await res.text();
    const remote = extractEntryHash(html);
    const local = currentEntryHash();
    if (!remote || !local) return;
    if (remote === local) return;

    // Throttle so we can never end up in a reload loop.
    const last = Number(sessionStorage.getItem(STORAGE_KEY) || 0);
    if (Date.now() - last < MIN_RELOAD_INTERVAL_MS) return;
    sessionStorage.setItem(STORAGE_KEY, String(Date.now()));

    // Clear browser Cache Storage + legacy service workers so the next load
    // pulls fresh HTML/JS and cannot be served by an older cached app shell.
    await Promise.all([clearBrowserCaches(), unregisterLegacyServiceWorkers()]);

    window.location.reload();
  } catch {
    /* offline or blocked — retry next visibility change */
  }
}

export function initVersionCheck(): void {
  if (!shouldRun()) return;

  // The app must always prefer the latest live UI over offline/PWA caching.
  window.setTimeout(unregisterLegacyServiceWorkers, 500);

  // Check right after boot (covers cold open of Chrome with restored tab).
  window.setTimeout(checkForUpdate, 1500);

  // Fires when returning from bfcache (Chrome/Safari restore).
  window.addEventListener("pageshow", (event) => {
    if ((event as PageTransitionEvent).persisted) {
      checkForUpdate();
    }
  });

  // Fires when user switches back to the tab / reopens the app.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      checkForUpdate();
    }
  });

  // Fires on focus (desktop) and when window regains focus on mobile.
  window.addEventListener("focus", checkForUpdate);
}
