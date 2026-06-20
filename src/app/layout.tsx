import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "イベントカレンダー",
  description: "企画者向けイベント管理・競合チェックカレンダー",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
