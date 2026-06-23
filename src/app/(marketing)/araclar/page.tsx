import type { Metadata } from "next";
import ToolsHubClient from "./page-client";

export const metadata: Metadata = {
  title: "Ücretsiz Sosyal Medya Araçları | Postly",
  description:
    "Caption, hook, hashtag, bio, CTA üreticileri, en iyi paylaşım saati, engagement hesaplayıcı ve daha fazlası — hepsi ücretsiz, giriş gerekmez.",
};

export default function Page() {
  return <ToolsHubClient />;
}
