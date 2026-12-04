import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import PageTransition from "@/components/PageTransition";
import PwaSetup from "@/components/PwaSetup";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const TITLE = "board.gg — 보드 스포츠 트릭 사전";
const DESCRIPTION =
  "틱톡처럼 트릭 영상을 스크롤해서 보고, 사전에서 트릭을 검색·추가하는 보드 스포츠 트릭 사전";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | board.gg",
  },
  description: DESCRIPTION,
  keywords: ["보드", "스케이트", "롱보드", "스켈보드", "트릭", "트릭 사전", "boardgg"],
  applicationName: "board.gg",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: "board.gg",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/icons/og-image.png", width: 630, height: 630, alt: "board.gg" }],
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/icons/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "board.gg",
  },
  manifest: "/manifest.json",
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <div className="app-shell">
          <PageTransition />
          <PwaSetup />
          <main className="page-area">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
