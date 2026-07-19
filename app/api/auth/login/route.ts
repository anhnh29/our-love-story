import { NextRequest, NextResponse } from "next/server";

import { handleRouteError, jsonError } from "@/lib/api";
import { verifyCredentials } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { loginSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = loginSchema.parse(await req.json());

    const user = await verifyCredentials(username, password);
    if (!user) {
      return jsonError("Sai tài khoản hoặc mật khẩu", 401);
    }

    const session = await getSession();
    session.userId = user.id;
    session.username = user.username;
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.json({ user });
  } catch (error) {
    return handleRouteError(error);
  }
}
