import Link from "next/link";

import { listPosts } from "@/lib/posts";

import { DeletePostButton } from "./delete-post-button";

export const metadata = { title: "Bài viết · Our Studio" };

export default async function PostsPage() {
  const posts = await listPosts();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Bài viết</h1>
        <Link
          href="/posts/new"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Viết bài mới
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="rounded-md border border-dashed border-black/15 p-10 text-center opacity-60 dark:border-white/20">
          Chưa có bài viết nào.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-black/10 dark:divide-white/15">
          {posts.map((post) => (
            <li
              key={post.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <Link
                  href={`/posts/${post.id}/edit`}
                  className="block truncate font-medium hover:underline"
                >
                  {post.title}
                </Link>
                <p className="text-sm opacity-60">
                  {post.published ? "Đã xuất bản" : "Nháp"} ·{" "}
                  {post.updatedAt.toLocaleDateString("vi-VN")}
                </p>
              </div>
              <DeletePostButton id={post.id} title={post.title} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
