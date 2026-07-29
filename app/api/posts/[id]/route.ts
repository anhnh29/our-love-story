import { NextRequest, NextResponse } from "next/server";

import { handleRouteError, jsonError } from "@/lib/api";
import { deletePost, getPost, updatePost } from "@/lib/posts";
import { postUpdateSchema } from "@/lib/validators";

// `params` is a Promise in Next.js 16 — synchronous access was removed.
type Context = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const post = await getPost(id);
    if (!post) return jsonError("Không tìm thấy bài viết", 404);
    return NextResponse.json({ post });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const input = postUpdateSchema.parse(await req.json());
    const post = await updatePost(id, input);
    return NextResponse.json({ post });
  } catch (error) {
    if (isRecordNotFound(error)) return jsonError("Không tìm thấy bài viết", 404);
    return handleRouteError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    await deletePost(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isRecordNotFound(error)) return jsonError("Không tìm thấy bài viết", 404);
    return handleRouteError(error);
  }
}

// Prisma raises P2025 when `where` matches no row on update/delete.
function isRecordNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2025"
  );
}
