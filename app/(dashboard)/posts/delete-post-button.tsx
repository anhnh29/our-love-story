"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeletePostButton({
  id,
  title,
  redirectTo,
}: {
  id: string;
  title: string;
  /** Where to go after a successful delete. Defaults to just refreshing. */
  redirectTo?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    if (!confirm(`Xóa kỷ niệm “${title}”?`)) return;

    setPending(true);
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });

    if (res.ok) {
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } else {
      setPending(false);
      alert("Xóa kỷ niệm thất bại");
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={pending}
      className="inline-flex min-h-11 items-center rounded-2xl border-2 border-pink px-5 py-2 font-display text-sm font-bold text-accent transition-colors hover:border-coral hover:bg-blush/50 disabled:opacity-50"
    >
      {pending ? "Đang xóa…" : "Xóa"}
    </button>
  );
}
