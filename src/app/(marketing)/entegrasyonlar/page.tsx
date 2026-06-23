import type { Metadata } from "next";
import EntegrasyonlarClient from "./page-client";

export const metadata: Metadata = {
  title: "Entegrasyonlar — 9 platform + API | Postly",
  description:
    "Instagram, TikTok, YouTube, X, LinkedIn, Facebook, Pinterest, Threads ve Bluesky resmi API'leriyle güvenli OAuth bağlantısı. Postly ile her şey tek yerde.",
};

export default function Page() {
  return <EntegrasyonlarClient />;
}
