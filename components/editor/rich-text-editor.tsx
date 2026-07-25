"use client";

import Image from "@tiptap/extension-image";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState } from "react";

import { uploadFile } from "@/lib/upload-client";
import { ALLOWED_UPLOAD_TYPES } from "@/lib/validators";

import { Video } from "./video-extension";

export function RichTextEditor({
  initialContent,
  onChange,
}: {
  initialContent: string;
  onChange: (html: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [StarterKit, Image, Video],
    content: initialContent,
    // Required for SSR — rendering immediately causes a hydration mismatch.
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "min-h-[320px] px-4 py-3 focus:outline-none" },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  async function onPickFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-picking the same file
    if (!file || !editor) return;

    setUploadError(null);
    setUploadPercent(0);

    try {
      const { publicUrl, kind } = await uploadFile(file, setUploadPercent);
      if (kind === "video") {
        editor.chain().focus().setVideo({ src: publicUrl }).run();
      } else {
        editor.chain().focus().setImage({ src: publicUrl }).run();
      }
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Upload thất bại",
      );
    } finally {
      setUploadPercent(null);
    }
  }

  if (!editor) {
    return <div className="min-h-95 rounded-2xl border-2 border-blush" />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-blush bg-white">
      {/* Toolbar scrolls horizontally on small screens rather than wrapping. */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b-2 border-blush p-2.5 whitespace-nowrap">
        <ToolbarButton
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          B
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <span className="italic">I</span>
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          H2
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          • List
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          ❝
        </ToolbarButton>

        <span className="mx-1 h-5 w-px shrink-0 bg-pink" />

        <ToolbarButton
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadPercent !== null}
        >
          {uploadPercent !== null
            ? `Đang tải ${uploadPercent}%`
            : "Chèn ảnh/video"}
        </ToolbarButton>

        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_UPLOAD_TYPES.join(",")}
          onChange={onPickFile}
          className="hidden"
        />
      </div>

      {uploadError && (
        <p role="alert" className="px-4 pt-2 text-sm text-red-600">
          {uploadError}
        </p>
      )}

      <EditorContent editor={editor} className="rich-text" />
    </div>
  );
}

function ToolbarButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 min-w-9 shrink-0 items-center justify-center rounded-[10px] px-2.5 font-display text-sm font-bold text-ink-heading transition-colors disabled:opacity-50 ${
        active ? "bg-pink" : "bg-blush hover:bg-pink"
      }`}
    >
      {children}
    </button>
  );
}
