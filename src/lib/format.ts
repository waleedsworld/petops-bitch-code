/**
 * Small, dependency-free helpers shared across the UI.
 *
 * These are intentionally pure functions with no React or DOM coupling so they
 * can be unit-tested in isolation and reused wherever needed.
 */

/** Clamp `value` into the inclusive `[min, max]` range. */
export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(Math.max(value, min), max);
}

/** Linear interpolation between `start` and `end` by `progress` (0..1). */
export function mix(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}

/** Build the asset path for a single scroll-hero video frame. */
export function getFrameSrc(index: number, frameSet: "landscape" | "portrait"): string {
  return `/media/${frameSet}-frames/frame-${String(index).padStart(3, "0")}.jpg`;
}

/** Convert an arbitrary label into a URL-safe slug. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Format a whole-dollar price for display, e.g. `formatPrice(42) === "$42"`. */
export function formatPrice(value: number): string {
  return `$${value.toFixed(0)}`;
}
