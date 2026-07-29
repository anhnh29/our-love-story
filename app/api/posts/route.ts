import { NextRequest, NextResponse } from "next/server";

import { handleRouteError } from "@/lib/api";
import { createPost, listPosts } from "@/lib/posts";
import { postInputSchema } from "@/lib/validators";

export async function GET() {
  try {
    return NextResponse.json({ posts: await listPosts() });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const input = postInputSchema.parse(await req.json());
    const post = await createPost(input);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
