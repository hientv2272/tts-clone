import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tts-clone.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TTS For Free Clone — Chuyển văn bản thành giọng nói AI miễn phí",
    template: "%s | TTS For Free Clone",
  },
  description:
    "Chuyển văn bản thành giọng nói AI tự nhiên, miễn phí. Hỗ trợ 70+ ngôn ngữ, 1.800+ giọng đọc, hội thoại đa giọng, lồng tiếng SRT. Tải MP3 không watermark.",
  keywords: [
    "TTS",
    "Text to speech",
    "Chuyển văn bản thành giọng nói",
    "AI voice",
    "Lồng tiếng",
    "Đọc văn bản",
    "Tiếng Việt",
  ],
  authors: [{ name: "TTS For Free Clone" }],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: siteUrl,
    siteName: "TTS For Free Clone",
    title: "TTS For Free Clone — Chuyển văn bản thành giọng nói AI miễn phí",
    description:
      "Tạo giọng đọc AI tự nhiên, hỗ trợ nhiều ngôn ngữ, không watermark. Miễn phí 100%.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TTS For Free Clone",
    description:
      "Chuyển văn bản thành giọng nói AI tự nhiên, miễn phí 100%.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090b16" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={inter.variable}>
      <body className="antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
