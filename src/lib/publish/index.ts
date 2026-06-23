import type { PublishProvider } from "./types";
import { MockProvider } from "./mock";
import { PostPeerProvider } from "./postpeer";

export * from "./types";

// Yapılandırmaya göre aktif sağlayıcıyı seçer.
// Seçilen sağlayıcı yapılandırılmamışsa (anahtar yok) güvenle mock'a düşer —
// böylece uygulama her zaman çalışır, anahtar gelince gerçek olur.
let cached: PublishProvider | null = null;

export function getPublishProvider(): PublishProvider {
  if (cached) return cached;

  const which = (process.env.PUBLISH_PROVIDER ?? "mock").toLowerCase();

  switch (which) {
    case "postpeer": {
      const key = process.env.POSTPEER_API_KEY ?? "";
      const p = new PostPeerProvider(key);
      cached = p.isConfigured() ? p : new MockProvider();
      break;
    }
    // outstand / postbridge adaptörleri aynı arayüzle buraya eklenir.
    default:
      cached = new MockProvider();
  }
  return cached;
}

/** UI'da "gerçek mi simülasyon mu" rozetini göstermek için. */
export function isLivePublishing() {
  const p = getPublishProvider();
  return p.name !== "mock";
}
