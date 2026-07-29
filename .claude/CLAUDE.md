# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository.

> See also `AGENTS.md` at the repo root: this is **Next.js 16**, which has
> breaking changes versus most training data. Read the relevant guide in
> `node_modules/next/dist/docs/` before writing code, and heed deprecations.

## Commands

```bash
pnpm install                 # install dependencies
pnpm dev                     # dev server at http://localhost:3000
pnpm build                   # prisma generate + production build
pnpm typecheck               # tsc --noEmit
pnpm lint                    # eslint
pnpm db:migrate              # create + apply a migration (dev)
pnpm db:deploy               # apply migrations (production)
pnpm db:studio               # Prisma Studio
pnpm hash-password "…"       # generate a bcrypt hash for an account
```

There is **no test suite** in this project yet. Verify changes with
`pnpm typecheck && pnpm lint && pnpm build`, plus a manual run against the app.

Setup: copy `.env.example` to `.env.local` and fill it in. Next 16 requires
Node 20.9+ and TypeScript 5.1+. For a local database:

```bash
docker run -d --name ourstudio-pg \
  -e POSTGRES_PASSWORD=devpass -e POSTGRES_DB=ourstudio \
  -p 55432:5432 postgres:16-alpine
```

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Prisma 7 + Postgres ·
iron-session · TipTap 3 · Cloudflare R2 · Tailwind v4. No `src/` directory —
`app/`, `lib/`, and `components/` sit at the repo root. Path alias: `@/*` → `./*`.

## Next.js 16 differences that bite

These are the ones already hit in this codebase — assume training data is stale:

| Older Next.js | This project |
|---|---|
| `middleware.ts`, `export function middleware()` | **`proxy.ts`**, `export function proxy()` |
| Middleware on Edge Runtime | Proxy is **Node.js runtime only**; setting `runtime` throws |
| `cookies()` synchronous | `cookies()` is **async** — `await cookies()` |
| `params` synchronous | `params` is a **Promise** — `await params` |

## Architecture

```
app/
  (auth)/login/            login page + client form
  (dashboard)/             layout re-checks session; posts list/new/edit
  api/auth/{login,logout}/ session create + destroy
  api/posts/[id]/          CRUD
  api/upload/presign/      issues R2 presigned URLs
lib/
  auth.ts        verifyCredentials + requireUser() — the real authz gate
  posts.ts       data access layer; every function calls requireUser()
  session.ts     iron-session config
  db.ts          Prisma client, lazily constructed
  s3.ts          S3 client pointed at R2
  sanitize.ts    HTML allowlist for editor content
  api.ts         shared route-handler error mapping
  validators.ts  zod schemas
components/editor/          TipTap editor + custom video node
components/pwa-icon.tsx     shared JSX for generated PWA icons
proxy.ts                    outer route gate (Next 16 name for middleware)
app/serwist/[path]/route.ts builds & serves the service worker on demand
app/sw.ts                   service worker source (runtime caching rules)
app/manifest.ts             Web App Manifest
app/apple-icon.tsx          iOS home-screen icon (Next.js file convention)
app/icons/icon-*/route.tsx  manifest icons, generated with next/og
app/offline/page.tsx        offline fallback (no auth required)
```

### Authorization is two-layer — keep it that way

`proxy.ts` only reads the session cookie to redirect early (**optimistic**). It
runs on every request including prefetches, so it must never query the database —
this follows the Next.js auth guide.

The actual gate is `requireUser()` (`lib/auth.ts`), called by every function in
`lib/posts.ts` and by each route handler that touches data. **When adding a new
route or data function, call `requireUser()` there** — do not rely on adding a
path to the proxy `matcher`. The two-layer split means a forgotten matcher entry
is not a data leak.

### Uploads bypass the server

Client → `POST /api/upload/presign` (server verifies session, validates MIME type
and size, returns a 5-minute presigned URL) → client `PUT`s the file **directly to
R2**. Files never pass through a serverless function, so Vercel payload and
timeout limits do not apply to large videos. Keep it that way; do not add a
server-side proxy upload route.

### Content is sanitized server-side

Post HTML comes from TipTap on the client and is rendered back with
`dangerouslySetInnerHTML`, so `sanitizePostContent()` runs in `lib/posts.ts`
**before the value is stored**. If you add an editor extension that emits a new
tag or attribute, add it to the allowlist in `lib/sanitize.ts` or it will be
silently stripped.

## PWA: Serwist, not next-pwa

Next.js 16 runs Turbopack by default for both `dev` and `build`. `next-pwa` /
`@ducanh2912/next-pwa` hook in via a webpack plugin and don't run under
Turbopack at all — so the base plan's PWA library choice doesn't work here.
`@serwist/turbopack` is the Turbopack-native replacement: instead of writing
`public/sw.js` at build time, the service worker is built on demand by
`app/serwist/[path]/route.ts` (a real Route Handler).

**Regex matchers in `app/sw.ts` test the full URL, not the pathname.**
Serwist's `RegExpRoute` runs `regExp.exec(url.href)` against
`"http://host/api/posts"`, not `"/api/posts"`. A `^`-anchored pattern like
`/^\/api\//` therefore never matches, and the rule silently falls through to
whatever's registered after it — this let `/api/posts` get cached under
`defaultCache`'s generic `/api/*` rule despite a rule that looked correct.
Use function matchers that check `pathname` explicitly instead of RegExp,
matching the style `defaultCache` itself uses.

**Test precache/offline-fallback behavior with `pnpm build && pnpm start`, not
`pnpm dev`.** Even under Turbopack, `next dev` has no static build output for
Serwist to glob, so the precache manifest is always empty in dev and
`app/offline` never gets exercised. `runtimeCaching` is intentionally forced
to `NetworkOnly` for everything in dev (see the `NODE_ENV` check in
`app/sw.ts`) since caching can't be meaningfully tested there anyway.

## Prisma 7 specifics

- Generator is `prisma-client` (not `prisma-client-js`); output goes to
  `lib/generated/prisma`, which is gitignored and regenerated by `postinstall`.
- Prisma 7 dropped the Rust engine, so a **driver adapter is required** —
  `@prisma/adapter-pg`, wired up in `lib/db.ts`.
- The datasource URL lives in `prisma.config.ts`, not in `schema.prisma`. That
  config loads `.env.local` then `.env` to match Next.js's own precedence.
- `lib/db.ts` builds the client **lazily behind a Proxy**. `next build` imports
  route modules while collecting page data, where `DATABASE_URL` is usually
  absent; connecting at module scope fails the build.

## Environment gotcha: escape `$` in bcrypt hashes

Next.js runs `dotenv-expand` over `.env` files, so a hash like `$2b$12$abc…` has
its `$2b` / `$12` segments substituted away as variable references. The app then
sees a truncated string and login **always** fails with "wrong password" — with
no other symptom. Quoting does not help; each `$` must be escaped as `\$`:

```env
AUTH_USER_1_PASSWORD_HASH=\$2b\$12\$tBviIfwaiWaO2d0q9uMO.eNb31Em1G4P0…
```

`pnpm hash-password` prints the escaped line ready to paste, and `lib/auth.ts`
validates the hash shape and throws a descriptive error rather than failing
silently. This applies to `.env` files only — when setting real environment
variables (e.g. in the Vercel dashboard), paste the hash **unescaped**.

## Conventions

- Accounts are hardcoded (two of them) via env vars; there is no user table.
  `session.userId` is `"1"` or `"2"` and is what `Post.createdBy` stores.
- Route handlers wrap their body in `try/catch` and delegate to
  `handleRouteError()` so unexpected errors are logged server-side and reported
  generically to the client.
- User-facing strings are Vietnamese; code, comments, and commit messages are
  English.
- Server-only modules (`lib/auth.ts`, `lib/db.ts`, `lib/posts.ts`, `lib/s3.ts`)
  import `server-only` to make accidental client imports a build error.
- `next` redirect params are validated (`safeNext` in the login form) — reject
  anything not starting with a single `/` to prevent open redirects.
