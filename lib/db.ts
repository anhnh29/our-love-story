import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/lib/generated/prisma/client";

// Prisma 7 ships without the Rust engine, so a driver adapter is required.
// `@prisma/adapter-pg` talks plain Postgres over TCP, which works with Neon's
// pooled connection string, Supabase, and a local Postgres alike.
function createPrismaClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });
}

type Client = ReturnType<typeof createPrismaClient>;

// Dev hot-reload would otherwise open a new pool on every module reload.
const globalForPrisma = globalThis as unknown as { prisma?: Client };

function getClient(): Client {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

/**
 * Lazily constructed: `next build` imports this module while collecting page
 * data, where DATABASE_URL is typically absent. Connecting eagerly at module
 * scope would fail the build, so the client is only created on first use.
 */
export const db = new Proxy({} as Client, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});
