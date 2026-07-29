import { ImageResponse } from "next/og";

import { appIconElement } from "@/components/pwa-icon";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(appIconElement({ size: 512, maskable: true }), {
    width: 512,
    height: 512,
  });
}
