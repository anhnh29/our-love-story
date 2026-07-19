"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeletePostButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    if (!confirm(`Xóa bài viết “${title}”?`)) return;

    setPending(true);
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    setPending(false);

    if (res.ok) {
      router.refresh();
    } else {
      alert("Xóa bài viết thất bại");
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={pending}
      className="shrink-0 rounded-md border border-black/15 px-3 py-1.5 text-sm text-red-600 disabled:opacity-50 dark:border-white/20"
    >
      {pending ? "Đang xóa…" : "Xóa"}
    </button>
  );
}
