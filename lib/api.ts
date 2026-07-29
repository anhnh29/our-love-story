import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { UnauthorizedError } from "@/lib/auth";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Maps thrown errors to responses. Unexpected errors are logged server-side and
 * reported generically so internal details never reach the client.
 */
export function handleRouteError(error: unknown) {
  if (error instanceof UnauthorizedError) {
    return jsonError("Unauthorized", 401);
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Dữ liệu không hợp lệ", issues: error.issues },
      { status: 400 },
    );
  }

  if (error instanceof SyntaxError) {
    return jsonError("Body không phải JSON hợp lệ", 400);
  }

  console.error("[api] unhandled error:", error);
  return jsonError("Đã có lỗi xảy ra", 500);
}
