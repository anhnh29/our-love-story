# OurStory theme — design spec

Apply the `files/OurStory.html` wireframe to the `our-studio` app: a couple's
private "love story" journal. Turn the wireframe into a real design system and
theme every page to match it closely, adding the pieces the wireframe has that
the app lacks (Home counter, Feed grid, Detail reader, category/tags, pill nav).

## Decisions (confirmed)

- **Category + Tags** → persisted in the DB (Prisma migration).
- **Personalization** → env-configurable (app name, couple initials, anniversary
  date) with the wireframe values as defaults.
- **Access** → everything stays behind login (no public routes).
- **Feed** → themed reader grid; cards open Detail; edit/delete live on Detail.
- **UI must follow `OurStory.html` closely.**

## Design system

- **Fonts** (`next/font/google`, `vietnamese` + `latin` subsets):
  Quicksand (headings/buttons/counter), Nunito (body), Caveat (script accents).
  CSS vars `--font-quicksand`, `--font-nunito`, `--font-caveat`.
- **Palette:** cream `#FFF5E4`, pink `#FFE3E1`/`#FFD1D1`, coral `#FF9494`→`#ff7a7a`;
  text browns `#7a4a4a` / `#5b3a3a` / `#9c6b6b` / `#a97a7a` / `#c05a5a`.
- **Shape/depth:** cards `rounded-3xl`, inputs `rounded-2xl`, pills `rounded-full`;
  soft glow shadows `rgba(255,148,148,·)`; glass (`backdrop-blur`) on login + nav.
- **Keyframes:** `floatBlob`, `floatBlobSlow`, `popIn`, `tickPulse` (from wireframe).
- Light-only warm theme — remove the dark-mode block in `globals.css`.
- Primitives in `globals.css`: `.btn-primary`, `.card`, `.field`, `.pill`, `.blob`.

## Data model

`Post` gains `category String @default("Kỷ niệm")` and `tags String[] @default([])`.
Categories: Hẹn hò · Kỷ niệm · Du lịch · Ăn uống · Bất ngờ. Excerpt is derived
from content server-side (strip HTML + truncate), not stored.

## Routes (all behind login)

| Route | Role |
|---|---|
| `/login` | Glass card + floating blobs, initials logo, Caveat title. Same auth. |
| `/home` (new) | Live anniversary counter from env start date + Caveat quote. Landing. |
| `/posts` | Feed reader grid + category filter chips. Cards → Detail. |
| `/posts/[id]` (new) | Detail reader: cover, title, tags, rendered `.rich-text`, edit/delete. |
| `/posts/new`, `/posts/[id]/edit` | Editor: title, category select, tags chips, themed TipTap. |

`/` redirects to `/home`; post-login redirect and `proxy.ts` matcher updated to
guard `/`, `/home`.

## Personalization (env, `NEXT_PUBLIC_*`)

`NEXT_PUBLIC_APP_NAME` ("Our Love Story"), `NEXT_PUBLIC_COUPLE_INITIALS` ("V&A"),
`NEXT_PUBLIC_ANNIVERSARY_DATE` ("2021-06-06"). Defaults = wireframe values.

## Responsive & states

Per `.claude/rules/claude-ui-rules.md`: mobile-first, `dvh`, safe-area insets,
≥44px touch targets, ≥16px inputs, toolbar `overflow-x-auto`, feed grid 1→2→3
cols, and loading/empty/error/upload states on every screen.

## Out of scope

Cover-image upload UI (display `coverUrl` if present, themed stripe placeholder
otherwise) and public share links.
