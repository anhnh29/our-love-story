import { createSerwistRoute } from "@serwist/turbopack";

// Serves the service worker built from app/sw.ts. Under Turbopack, webpack
// plugins (which is how next-pwa/@serwist/next work) don't run, so Serwist
// builds the worker on demand through this route handler instead of writing
// public/sw.js at build time.
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    swSrc: "app/sw.ts",
    // Defaults to esbuild-wasm on non-Windows unless told otherwise; we only
    // install native `esbuild` (faster, no wasm runtime needed).
    useNativeEsbuild: true,
    additionalPrecacheEntries: [
      {
        url: "/offline",
        // Needs its own revision since it isn't part of the auto-discovered
        // static file manifest (it's a server-rendered App Router page).
        revision: process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now()),
      },
    ],
  });
