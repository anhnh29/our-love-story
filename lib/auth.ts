import "server-only";

import bcrypt from "bcryptjs";

import { getSession } from "@/lib/session";

export interface AppUser {
  id: string;
  username: string;
}

// A valid bcrypt hash of a value nobody can guess. Compared against when the
// username is unknown so that a wrong username costs the same time as a wrong
// password — otherwise response timing leaks which usernames exist.
const DUMMY_HASH =
  "$2b$10$LXRbhWgKUFW3lo2djuv3cutOwpaqnlrgFKbl37atHo8XwqqLya/T2";

// Read lazily: env vars are not guaranteed to be present at build time.
function getUsers() {
  return [
    {
      id: "1",
      username: process.env.AUTH_USER_1_USERNAME,
      passwordHash: process.env.AUTH_USER_1_PASSWORD_HASH,
    },
    {
      id: "2",
      username: process.env.AUTH_USER_2_USERNAME,
      passwordHash: process.env.AUTH_USER_2_PASSWORD_HASH,
    },
  ].filter(
    (u): u is { id: string; username: string; passwordHash: string } => {
      if (!u.username || !u.passwordHash) return false;

      // Next.js runs dotenv-expand over .env files, so an unescaped bcrypt hash
      // gets its `$2b`/`$12`/… segments substituted away. Without this check the
      // only symptom is a permanent "wrong password", which is near-impossible
      // to diagnose. See scripts/hash-password.mjs.
      if (!/^\$2[aby]\$\d{2}\$.{53}$/.test(u.passwordHash)) {
        throw new Error(
          `Password hash for user "${u.username}" is malformed. In .env.local ` +
            `each "$" in the bcrypt hash must be escaped as "\\$" — otherwise ` +
            `Next.js expands it as a variable reference. Run: pnpm hash-password "…"`,
        );
      }
      return true;
    },
  );
}

export async function verifyCredentials(
  username: string,
  password: string,
): Promise<AppUser | null> {
  const user = getUsers().find((u) => u.username === username);

  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return null;

  return { id: user.id, username: user.username };
}

/**
 * The authorization checkpoint for the data layer.
 *
 * `proxy.ts` only does an optimistic cookie check, so every route handler and
 * server action that touches data must call this — it is the real gate.
 */
export async function requireUser(): Promise<AppUser> {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId || !session.username) {
    throw new UnauthorizedError();
  }
  return { id: session.userId, username: session.username };
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}
