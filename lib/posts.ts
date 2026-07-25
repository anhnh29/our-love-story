import "server-only";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { makeExcerpt } from "@/lib/excerpt";
import { sanitizePostContent } from "@/lib/sanitize";
import type { PostInput } from "@/lib/validators";

/**
 * Data Access Layer for posts.
 *
 * Every function here calls `requireUser()` first. `proxy.ts` is only an
 * optimistic pre-filter, so this is where authorization is actually enforced.
 */

/** A feed card: list fields plus a derived plain-text excerpt (no full HTML). */
export interface PostListItem {
  id: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string;
  tags: string[];
  published: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function listPosts(): Promise<PostListItem[]> {
  await requireUser();
  const posts = await db.post.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      content: true,
      coverUrl: true,
      category: true,
      tags: true,
      published: true,
      createdBy: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Strip HTML down to an excerpt here so full post bodies never ship to the feed.
  return posts.map(({ content, ...rest }) => ({
    ...rest,
    excerpt: makeExcerpt(content),
  }));
}

export async function getPost(id: string) {
  await requireUser();
  return db.post.findUnique({ where: { id } });
}

export async function createPost(input: PostInput) {
  const user = await requireUser();
  return db.post.create({
    data: {
      title: input.title,
      content: sanitizePostContent(input.content),
      coverUrl: input.coverUrl ?? null,
      category: input.category,
      tags: input.tags,
      published: input.published,
      createdBy: user.id,
    },
  });
}

export async function updatePost(id: string, input: Partial<PostInput>) {
  await requireUser();
  return db.post.update({
    where: { id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.content !== undefined && {
        content: sanitizePostContent(input.content),
      }),
      ...(input.coverUrl !== undefined && { coverUrl: input.coverUrl ?? null }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.tags !== undefined && { tags: input.tags }),
      ...(input.published !== undefined && { published: input.published }),
    },
  });
}

export async function deletePost(id: string) {
  await requireUser();
  return db.post.delete({ where: { id } });
}
