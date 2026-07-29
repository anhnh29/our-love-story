import { ImageResponse } from "next/og";

import { appIconElement } from "@/components/pwa-icon";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(appIconElement({ size: 192 }), {
    width: 192,
    height: 192,
  });
}
