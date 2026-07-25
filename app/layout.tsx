import type { Metadata, Viewport } from "next";
import { Caveat, Nunito, Quicksand } from "next/font/google";
import "./globals.css";

import { SerwistProvider } from "@serwist/turbopack/react";

import { APP_NAME } from "@/lib/site";

// Nunito = body/UI, Quicksand = headings/buttons/counter, Caveat = script accents.
// `vietnamese` subset is required — the entire UI is in Vietnamese.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "vietnamese"],
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin", "vietnamese"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  // Caveat has no `vietnamese` subset; latin-ext is the widest it offers.
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Nơi lưu giữ mọi chuyện của tụi mình",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFF5E4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${nunito.variable} ${quicksand.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SerwistProvider swUrl="/serwist/sw.js">{children}</SerwistProvider>
      </body>
    </html>
  );
}
