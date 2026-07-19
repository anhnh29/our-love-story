import { notFound } from "next/navigation";

import { PostForm } from "@/components/post-form";
import { getPost } from "@/lib/posts";

export const metadata = { title: "Sửa bài viết · Our Studio" };

// `params` is a Promise in Next.js 16.
export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPost(id);

  if (!post) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Sửa bài viết</h1>
      <PostForm
        initial={{
          id: post.id,
          title: post.title,
          content: post.content,
          published: post.published,
        }}
      />
    </div>
  );
}
