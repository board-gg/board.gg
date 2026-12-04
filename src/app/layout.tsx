import type { Metadata, Viewport } from "next";
import BottomNav from "@/components/BottomNav";
import PageTransition from "@/components/PageTransition";
import "./globals.css";

export const metadata: Metadata = {
  title: "board.gg",
  description: "보드 스포츠 트릭 사전 — 틱톡처럼 트릭 영상을 보고 배우세요",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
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
          <main className="page-area">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
