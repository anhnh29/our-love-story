import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, RuntimeCaching } from "serwist";
import { ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist } from "serwist";

// `self` here type-checks against `Window` (the active tsconfig only has the
// "dom" lib, not "webworker" — adding "webworker" causes lib-merge conflicts
// with "dom"). Augmenting `Window` instead of switching libs keeps this file
// checkable under the app's normal tsconfig; it has no effect at runtime,
// since esbuild (not tsc) is what actually bundles this file.
declare global {
  interface Window {
    __SW_MANIFEST?: (PrecacheEntry | string)[];
  }
}

// Mirrors .claude/plans/plan-pwa.md §3: auth/posts/upload must always be
// NetworkOnly — a cached login/logout response or stale post list would be
// a correctness bug, not just a UX one. These rules are prepended so they
// win over defaultCache's own (more permissive) generic `/api/*` rule.
//
// Matchers are functions testing `pathname`, not RegExp — Serwist's
// RegExpRoute runs `regExp.exec(url.href)` against the *full URL*
// ("http://host/api/posts"), so a `^`-anchored pattern like /^\/api\// can
// never match and the rule silently falls through. Confirmed by inspecting
// node_modules/serwist's RegExpRoute source directly after this exact anchor
// bug let /api/posts get cached under defaultCache's generic "apis" rule.
const runtimeCaching: RuntimeCaching[] =
  process.env.NODE_ENV === "production"
    ? [
        {
          matcher: ({ url: { pathname }, sameOrigin }) =>
            sameOrigin && /^\/api\/(auth|posts|upload)(\/|$)/.test(pathname),
          handler: new NetworkOnly(),
        },
        {
          matcher: ({ url: { pathname }, sameOrigin }) =>
            sameOrigin && pathname === "/posts",
          handler: new NetworkFirst({
            cacheName: "posts-page",
            networkTimeoutSeconds: 5,
            plugins: [
              new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 24 * 60 * 60 }),
            ],
          }),
        },
        ...defaultCache,
      ]
    : [{ matcher: /.*/i, handler: new NetworkOnly() }];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher: ({ request }) => request.destination === "document",
      },
    ],
  },
});

serwist.addEventListeners();
