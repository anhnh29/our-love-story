import { NextResponse } from "next/server";

import { handleRouteError } from "@/lib/api";
import { getSession } from "@/lib/session";

export async function POST() {
  try {
    const session = await getSession();
    session.destroy();
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
