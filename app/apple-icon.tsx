import { ImageResponse } from "next/og";

import { appIconElement } from "@/components/pwa-icon";

// Special Next.js file convention: auto-injects
// <link rel="apple-touch-icon" href="/apple-icon">. iOS reads this tag
// directly rather than the manifest's icons array.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(appIconElement({ size: 180 }), size);
}
