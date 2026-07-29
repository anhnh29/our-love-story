"use client";

import { useRef, useState } from "react";

import { uploadFile } from "@/lib/upload-client";

// Only images make sense as a feed thumbnail (the feed renders it in an <img>).
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

/**
 * Cover / thumbnail picker for the editor. Uploads straight to R2 via the
 * presigned-URL flow and reports the public URL up to the form. This becomes
 * the main image shown on the Feed card and the post detail.
 */
export function CoverUpload({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [percent, setPercent] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploading = percent !== null;

  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-picking the same file
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Ảnh bìa chỉ nhận file ảnh (jpg, png, webp, gif).");
      return;
    }

    setError(null);
    setPercent(0);
    try {
      const { publicUrl } = await uploadFile(file, setPercent);
      onChange(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload thất bại");
    } finally {
      setPercent(null);
    }
  }

  return (
    <div>
      <label className="field-label">Ảnh bìa (hiển thị ở Feed)</label>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        onChange={onPick}
        className="hidden"
      />

      {value ? (
        <div className="overflow-hidden rounded-2xl border-2 border-blush bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Ảnh bìa"
            className="aspect-video w-full max-w-full object-cover"
          />
          <div className="flex flex-wrap gap-2 p-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="btn-ghost"
            >
              {uploading ? `Đang tải ${percent}%` : "Đổi ảnh"}
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                onChange(null);
              }}
              disabled={uploading}
              className="inline-flex min-h-11 items-center rounded-2xl border-2 border-pink px-5 font-display text-sm font-bold text-accent transition-colors hover:border-coral hover:bg-blush/50 disabled:opacity-50"
            >
              Xóa ảnh
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-pink bg-white/60 text-ink-soft transition-colors hover:border-coral hover:bg-blush/40 disabled:opacity-60"
        >
          {uploading ? (
            <span className="font-display text-sm font-bold text-accent">
              Đang tải {percent}%
            </span>
          ) : (
            <>
              <span className="text-3xl">🖼️</span>
              <span className="font-display text-sm font-bold text-ink-heading">
                Chọn ảnh bìa
              </span>
              <span className="text-xs text-ink-faint">
                Ảnh này sẽ là ảnh chính trên Feed
              </span>
            </>
          )}
        </button>
      )}

      {uploading && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-blush">
          <div
            className="h-full rounded-full bg-coral transition-[width] duration-200"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-accent">
          {error}
        </p>
      )}
    </div>
  );
}
