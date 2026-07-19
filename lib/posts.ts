import "server-only";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { sanitizePostContent } from "@/lib/sanitize";
import type { PostInput } from "@/lib/validators";

/**
 * Data Access Layer for posts.
 *
 * Every function here calls `requireUser()` first. `proxy.ts` is only an
 * optimistic pre-filter, so this is where authorization is actually enforced.
 */

export async function listPosts() {
  await requireUser();
  return db.post.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      coverUrl: true,
      published: true,
      createdBy: true,
      createdAt: true,
      updatedAt: true,
    },
  });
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
      ...(input.published !== undefined && { published: input.published }),
    },
  });
}

export async function deletePost(id: string) {
  await requireUser();
  return db.post.delete({ where: { id } });
}
