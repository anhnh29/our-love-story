import { redirect } from "next/navigation";

import { NavPills } from "@/components/nav-pills";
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
    <div className="relative flex min-h-dvh flex-1 flex-col bg-cream">
      <NavPills />
      {/* Logout sits top-right, out of the way of the centered pill nav. */}
      <div className="fixed right-3 top-[calc(env(safe-area-inset-top)+10px)] z-100 sm:right-5 sm:top-[calc(env(safe-area-inset-top)+18px)]">
        <LogoutButton />
      </div>
      {/* Pad the top so content clears the fixed nav on every screen. */}
      <main className="flex-1 pt-19.5 sm:pt-25">{children}</main>
    </div>
  );
}
