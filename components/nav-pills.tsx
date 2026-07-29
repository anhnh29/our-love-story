"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// The floating glass pill nav from the wireframe: Home · Đăng bài · Feed.
// Fixed top-center; active tab derived from the current path.
const LINKS = [
  { href: "/home", label: "Trang chủ", match: (p: string) => p === "/home" },
  {
    // Feed = the posts list and any post detail/edit view, but NOT the
    // "new" route — that belongs to "Đăng bài".
    href: "/posts",
    label: "Bản tin",
    match: (p: string) =>
      p === "/posts" ||
      (p.startsWith("/posts/") && !p.startsWith("/posts/new")),
  },
  {
    href: "/posts/new",
    label: "Đăng bài",
    match: (p: string) => p.startsWith("/posts/new"),
  },
];

export function NavPills() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed left-1/2 top-[calc(env(safe-area-inset-top)+10px)] z-100 -translate-x-1/2 rounded-full border border-white/60 bg-white/75 p-1.5 shadow-[0_6px_24px_rgba(255,148,148,0.28)] backdrop-blur-md sm:top-[calc(env(safe-area-inset-top)+18px)]"
      aria-label="Điều hướng chính"
    >
      <ul className="flex items-center gap-1">
        {LINKS.map((link) => {
          const active = link.match(pathname);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[36px] items-center rounded-full px-3 py-1.5 font-display text-[11px] font-bold transition-colors sm:px-4 sm:text-[13px] ${
                  active
                    ? "bg-coral text-white"
                    : "text-ink-soft hover:bg-blush/60"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
