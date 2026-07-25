"use client";

import Link from "next/link";
import { useState } from "react";

import { CATEGORIES, coverStripe } from "@/lib/categories";
import type { PostListItem } from "@/lib/posts";

const ALL = "Tất cả";
const FILTERS = [ALL, ...CATEGORIES];

export function Feed({ posts }: { posts: PostListItem[] }) {
  const [active, setActive] = useState<string>(ALL);

  const filtered =
    active === ALL ? posts : posts.filter((p) => p.category === active);

  return (
    <div className="mx-auto w-full max-w-[1080px] px-4 sm:px-6">
      <h1 className="mb-5 text-center font-display text-3xl font-bold text-ink-heading sm:text-[44px]">
        Nhật ký của tụi mình
      </h1>

      {/* Category filter chips — scroll horizontally on small screens. */}
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {FILTERS.map((cat) => {
          const on = cat === active;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActive(cat)}
              aria-pressed={on}
              className={`min-h-[38px] rounded-full px-5 font-display text-[13px] font-bold transition-colors ${
                on ? "bg-coral text-white" : "bg-blush text-accent hover:bg-pink"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState hasAny={posts.length > 0} />
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {filtered.map((post) => (
            <FeedCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

function FeedCard({ post }: { post: PostListItem }) {
  return (
    <Link
      href={`/posts/${post.id}`}
      className="group overflow-hidden rounded-[20px] bg-white shadow-glow-sm transition-transform hover:-translate-y-1.5"
    >
      <div
        className="relative flex aspect-square w-full items-center justify-center"
        style={
          post.coverUrl
            ? undefined
            : { background: coverStripe(post.id) }
        }
      >
        {post.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverUrl}
            alt={post.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="font-mono text-[11px] text-ink-heading/50">
            ảnh kỷ niệm
          </span>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-accent">
          {post.category}
        </span>
        {!post.published && (
          <span className="absolute right-3 top-3 rounded-full bg-ink-heading/70 px-3 py-1 text-[11px] font-bold text-white">
            Nháp
          </span>
        )}
      </div>
      <div className="px-4.5 py-4">
        <h3 className="mb-1.5 font-display text-[15px] font-bold leading-snug text-ink">
          {post.title}
        </h3>
        <p className="mb-2.5 line-clamp-2 text-[12.5px] leading-normal text-ink-faint">
          {post.excerpt || "Chưa có nội dung"}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span key={tag} className="text-[11px] font-semibold text-coral-soft">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

function EmptyState({ hasAny }: { hasAny: boolean }) {
  return (
    <div className="card mx-auto max-w-md px-8 py-12 text-center">
      <p className="mb-1 font-display text-lg font-bold text-ink-heading">
        {hasAny ? "Chưa có kỷ niệm nào ở mục này" : "Chưa có kỷ niệm nào"}
      </p>
      <p className="mb-6 text-sm text-ink-faint">
        {hasAny
          ? "Thử chọn mục khác, hoặc viết một kỷ niệm mới nhé."
          : "Viết kỷ niệm đầu tiên của tụi mình thôi 🩷"}
      </p>
      <Link href="/posts/new" className="btn-primary">
        Viết kỷ niệm mới
      </Link>
    </div>
  );
}
