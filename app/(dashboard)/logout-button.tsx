"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      onClick={onClick}
      disabled={pending}
      className="rounded-md border border-black/15 px-3 py-1.5 disabled:opacity-50 dark:border-white/20"
    >
      {pending ? "Đang thoát…" : "Đăng xuất"}
    </button>
  );
}
