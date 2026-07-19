import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";

import { LogoutButton } from "./logout-button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Re-check here rather than trusting proxy.ts — proxy is optimistic only.
  const session = await getSession();
  if (!session.isLoggedIn) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-black/10 px-6 py-3 dark:border-white/15">
        <Link href="/posts" className="font-semibold">
          Our Studio
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="opacity-60">{session.username}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 p-6">{children}</main>
    </div>
  );
}
