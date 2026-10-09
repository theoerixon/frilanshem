import { lazy, type ComponentType } from "react";
import { recoverFromChunkLoadError } from "@/lib/chunkRecovery";

/**
 * Like React.lazy, but recovers from stale/failed chunk loads
 * ("Importing a module script failed") by retrying once and then
 * clearing stale caches and reloading with a cache-busting URL,
 * instead of crashing to a blank screen.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (err) {
      try {
        await new Promise((r) => setTimeout(r, 400));
        return await factory();
      } catch {
        void recoverFromChunkLoadError(err);
        // Keep Suspense pending while the page reloads (or the fallback shows).
        return new Promise<{ default: T }>(() => {});
      }
    }
  });
}
