"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { RichTextEditor } from "@/components/editor/rich-text-editor";

export interface PostFormValues {
  id?: string;
  title: string;
  content: string;
  published: boolean;
}

export function PostForm({ initial }: { initial: PostFormValues }) {
  const router = useRouter();
  const isEdit = Boolean(initial.id);

  const [title, setTitle] = useState(initial.title);
  const [content, setContent] = useState(initial.content);
  const [published, setPublished] = useState(initial.published);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const res = await fetch(
        isEdit ? `/api/posts/${initial.id}` : "/api/posts",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, published }),
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Lưu bài viết thất bại");
        return;
      }

      router.push("/posts");
      router.refresh();
    } catch {
      setError("Không kết nối được máy chủ");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Tiêu đề</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
          className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-lg outline-none focus:border-blue-500 dark:border-white/20"
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Nội dung</span>
        <RichTextEditor initialContent={initial.content} onChange={setContent} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
        />
        Xuất bản
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-foreground px-4 py-2 font-medium text-background disabled:opacity-50"
        >
          {pending ? "Đang lưu…" : isEdit ? "Cập nhật" : "Tạo bài viết"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/posts")}
          className="rounded-md border border-black/15 px-4 py-2 dark:border-white/20"
        >
          Hủy
        </button>
      </div>
    </form>
  );
}
