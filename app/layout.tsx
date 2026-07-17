import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "실험 리포트 조립소",
  description: "본 사실과 생각한 뜻을 근거로 이어 실험 리포트를 완성해요.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
