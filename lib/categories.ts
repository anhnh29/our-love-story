/**
 * Post categories. Shared by the editor select, the feed filter chips, and the
 * zod validator. Stored on `Post.category` as one of these exact strings.
 */

export const CATEGORIES = [
  "Hẹn hò",
  "Kỷ niệm",
  "Du lịch",
  "Ăn uống",
  "Bất ngờ",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const DEFAULT_CATEGORY: Category = "Kỷ niệm";

// Swatch colors used to build the striped placeholder cover for posts without
// an uploaded cover image — mirrors the wireframe's `swatchStripe`.
const SWATCHES = ["#FFD1D1", "#FFE3E1", "#FF9494", "#FFF0E0"];

/** Stable diagonal-stripe gradient derived from a post id (deterministic). */
export function coverStripe(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const c = SWATCHES[hash % SWATCHES.length];
  return `repeating-linear-gradient(135deg, ${c} 0px, ${c} 14px, #ffffff 14px, #ffffff 16px)`;
}
