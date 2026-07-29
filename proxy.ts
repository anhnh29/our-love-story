import { getIronSession } from "iron-session";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import type { SessionData } from "@/lib/session";
import { getSessionOptions } from "@/lib/session";

/**
 * Optimistic auth gate.
 *
 * In Next.js 16 `middleware` was renamed to `proxy` and always runs on the
 * Node.js runtime (the `runtime` config option throws here).
 *
 * This only reads the session cookie so prefetches stay cheap — it is NOT the
 * authorization boundary. Every route handler calls `requireUser()` itself.
 */
export async function proxy(req: NextRequest) {
  const res = NextResponse.next();
  const { pathname } = req.nextUrl;

  const session = await getIronSession<SessionData>(
    req,
    res,
    getSessionOptions(),
  );
  const isLoggedIn = Boolean(session.isLoggedIn);

  // Already signed in and hitting /login → send to the home page.
  if (pathname === "/login") {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/home", req.url));
    }
    return res;
  }

  if (!isLoggedIn) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return res;
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/home",
    "/posts/:path*",
    "/api/posts/:path*",
    "/api/upload/:path*",
  ],
};
