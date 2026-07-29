import type { MetadataRoute } from "next";

import { APP_NAME } from "@/lib/site";

// Keep this consistent with app/layout.tsx (viewport.themeColor) and the cream
// page background — a mismatched theme/background is what makes the installed
// PWA look wrong (black bar over a cream UI, white splash flash).
const THEME = "#FFF5E4"; // cream — matches <meta name="theme-color">

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: "Nơi lưu giữ mọi chuyện của tụi mình",
    // Land on the home counter; proxy.ts redirects to /login if the session
    // has expired.
    start_url: "/home",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: THEME,
    theme_color: THEME,
    icons: [
      { src: "/icons/icon-192", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
