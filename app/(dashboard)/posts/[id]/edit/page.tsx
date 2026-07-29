import { notFound } from "next/navigation";

import { PostForm } from "@/components/post-form";
import { type Category, DEFAULT_CATEGORY } from "@/lib/categories";
import { getPost } from "@/lib/posts";
import { APP_NAME } from "@/lib/site";

export const metadata = { title: `Sửa kỷ niệm · ${APP_NAME}` };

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
    <PostForm
      heading="Sửa kỷ niệm"
      initial={{
        id: post.id,
        title: post.title,
        content: post.content,
        coverUrl: post.coverUrl,
        category: (post.category as Category) ?? DEFAULT_CATEGORY,
        tags: post.tags,
        published: post.published,
      }}
    />
  );
}
