import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Postly — Tek panelden tüm sosyal medyan",
  description:
    "İçeriği bir kez yükle, dokuz platforma yayınla. Postly; planlama, AI içerik stüdyosu, analitik ve birleşik gelen kutusunu tek bir akıcı panelde toplar.",
  metadataBase: new URL("https://postly.app"),
  openGraph: {
    title: "Postly — Tek panelden tüm sosyal medyan",
    description:
      "İçeriği bir kez yükle, dokuz platforma yayınla. Planlama, AI stüdyo, analitik, gelen kutusu.",
    type: "website",
    locale: "tr_TR",
    siteName: "Postly",
  },
  twitter: {
    card: "summary_large_image",
    title: "Postly — Tek panelden tüm sosyal medyan",
    description:
      "İçeriği bir kez yükle, dokuz platforma yayınla. Planlama, AI stüdyo, analitik, gelen kutusu.",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className="js" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
