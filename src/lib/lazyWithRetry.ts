import { lazy, type ComponentType } from "react";

const KEY = "lazy-retry-reloaded";

/**
 * Like React.lazy, but recovers from stale/failed chunk loads
 * ("Importing a module script failed") by retrying once and then
 * doing a single full page reload instead of crashing to a blank screen.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const mod = await factory();
      sessionStorage.removeItem(KEY);
      return mod;
    } catch (err) {
      try {
        await new Promise((r) => setTimeout(r, 400));
        return await factory();
      } catch {
        if (!sessionStorage.getItem(KEY)) {
          sessionStorage.setItem(KEY, "1");
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
        throw err;
      }
    }
  });
}
