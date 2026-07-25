import Link from "next/link";
import { notFound } from "next/navigation";

import { coverStripe } from "@/lib/categories";
import { getPost } from "@/lib/posts";
import { APP_NAME } from "@/lib/site";

import { DeletePostButton } from "../delete-post-button";

// `params` is a Promise in Next.js 16.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPost(id);
  return { title: post ? `${post.title} · ${APP_NAME}` : APP_NAME };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  return (
    <article className="mx-auto w-full max-w-[720px] px-4 pb-16 sm:px-6">
      <Link
        href="/posts"
        className="mb-5 inline-flex items-center gap-1.5 font-display text-[13px] font-bold text-accent hover:underline"
      >
        ← Quay lại Feed
      </Link>

      <div
        className="relative mb-7 flex aspect-video w-full items-center justify-center overflow-hidden rounded-3xl"
        style={post.coverUrl ? undefined : { background: coverStripe(post.id) }}
      >
        {post.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverUrl}
            alt={post.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="font-mono text-[13px] text-ink-heading/50">
            ảnh kỷ niệm
          </span>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3.5 py-1.5 text-[12px] font-bold text-accent">
          {post.category}
        </span>
        {!post.published && (
          <span className="absolute right-4 top-4 rounded-full bg-ink-heading/70 px-3.5 py-1.5 text-[12px] font-bold text-white">
            Nháp
          </span>
        )}
      </div>

      <h1 className="mb-3.5 font-display text-2xl font-bold leading-tight text-ink sm:text-[32px]">
        {post.title}
      </h1>

      {post.tags.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Content is sanitized in lib/posts.ts before it is stored. */}
      <div
        className="rich-text text-base leading-[1.85] text-ink-soft"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-blush pt-6">
        <Link href={`/posts/${post.id}/edit`} className="btn-ghost">
          Sửa kỷ niệm
        </Link>
        <DeletePostButton id={post.id} title={post.title} redirectTo="/posts" />
      </div>
    </article>
  );
}
