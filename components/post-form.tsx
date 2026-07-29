"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { CoverUpload } from "@/components/cover-upload";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { CATEGORIES, type Category } from "@/lib/categories";

export interface PostFormValues {
  id?: string;
  title: string;
  content: string;
  coverUrl: string | null;
  category: Category;
  tags: string[];
  published: boolean;
}

export function PostForm({
  initial,
  heading,
}: {
  initial: PostFormValues;
  heading: string;
}) {
  const router = useRouter();
  const isEdit = Boolean(initial.id);

  const [title, setTitle] = useState(initial.title);
  const [content, setContent] = useState(initial.content);
  const [coverUrl, setCoverUrl] = useState<string | null>(initial.coverUrl);
  const [category, setCategory] = useState<Category>(initial.category);
  const [tagsInput, setTagsInput] = useState(initial.tags.join(", "));
  const [published, setPublished] = useState(initial.published);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Live chips, parsed from the comma-separated input — mirrors the wireframe.
  const tags = useMemo(
    () =>
      tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsInput],
  );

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
          body: JSON.stringify({
            title,
            content,
            coverUrl,
            category,
            tags,
            published,
          }),
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Lưu kỷ niệm thất bại");
        return;
      }

      const data = await res.json().catch(() => ({}));
      // Go to the new/updated post's detail view.
      const nextId = data?.post?.id ?? initial.id;
      router.push(nextId ? `/posts/${nextId}` : "/posts");
      router.refresh();
    } catch {
      setError("Không kết nối được máy chủ");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto w-full max-w-190 px-4 pb-16 sm:px-6"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-ink-heading sm:text-[32px]">
          {heading}
        </h1>
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
              Đang lưu…
            </>
          ) : (
            "Lưu bài viết"
          )}
        </button>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        maxLength={200}
        placeholder="Tiêu đề kỷ niệm hôm nay..."
        className="field mb-4 font-display text-xl! font-bold"
      />

      <div className="mb-4">
        <CoverUpload value={coverUrl} onChange={setCoverUrl} />
      </div>

      <div className="mb-4 flex flex-col gap-3.5 sm:flex-row">
        <div className="sm:flex-1">
          <label htmlFor="category" className="field-label">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="field font-bold"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:flex-2">
          <label htmlFor="tags" className="field-label">
            Tags (cách nhau bởi dấu phẩy)
          </label>
          <input
            id="tags"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="#foodie, #cuoituan"
            className="field"
          />
        </div>
      </div>

      {tags.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
      )}

      <label className="field-label">Nội dung</label>
      <RichTextEditor initialContent={initial.content} onChange={setContent} />

      <label className="mt-5 flex items-center gap-2.5 text-sm font-semibold text-ink-muted">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="h-5 w-5 accent-coral"
        />
        Xuất bản kỷ niệm này
      </label>

      {error && (
        <p role="alert" className="mt-4 text-sm font-semibold text-accent">
          {error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Đang lưu…" : isEdit ? "Cập nhật" : "Tạo kỷ niệm"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/posts")}
          className="btn-ghost"
        >
          Hủy
        </button>
      </div>
    </form>
  );
}
