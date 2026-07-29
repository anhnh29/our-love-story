import type { NextConfig } from "next";

import { withSerwist } from "@serwist/turbopack";

// PWA: `@serwist/turbopack`, not `next-pwa`/`@ducanh2912/next-pwa` (the base
// plan's choice) — those hook into webpack via a plugin, and Next.js 16 runs
// Turbopack by default in both dev and build, where webpack plugins don't
// apply. Serwist ships a Turbopack-native path: the service worker is built
// on demand through a route handler (app/serwist/[path]/route.ts) instead of
// a webpack build step. See README.md "PWA" section.
const nextConfig: NextConfig = {
  /* config options here */
};

export default withSerwist(nextConfig);
