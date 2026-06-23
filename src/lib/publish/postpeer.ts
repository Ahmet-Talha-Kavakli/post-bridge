import type {
  ConnectResult,
  Platform,
  PublishInput,
  PublishProvider,
  PublishResultItem,
} from "./types";

// PostPeer adaptörü — birleşik sosyal paylaşım API'si (yönetimli OAuth).
// POSTPEER_API_KEY .env'e konunca otomatik aktif olur.
// Endpoint'ler PostPeer REST API'sine göredir; anahtar geldiğinde test edilip
// nihai alan adları doğrulanmalıdır. Anahtar yokken bu sağlayıcı seçilmez.

const BASE = "https://api.postpeer.dev/v1";

export class PostPeerProvider implements PublishProvider {
  readonly name = "postpeer";
  private key: string;

  constructor(key: string) {
    this.key = key;
  }

  isConfigured() {
    return this.key.length > 0;
  }

  private headers() {
    return {
      Authorization: `Bearer ${this.key}`,
      "Content-Type": "application/json",
    };
  }

  async connect(platform: Platform): Promise<ConnectResult> {
    // PostPeer yönetimli OAuth: bir bağlantı oturumu oluştur, authUrl döndür.
    const res = await fetch(`${BASE}/connect`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({
        platform,
        redirectUrl: `${siteUrl()}/api/social/callback`,
      }),
    });
    if (!res.ok) throw new Error(`PostPeer connect failed: ${res.status}`);
    const data = await res.json();
    return { authUrl: data.authUrl ?? data.url };
  }

  async publish(input: PublishInput): Promise<PublishResultItem[]> {
    const results: PublishResultItem[] = [];
    // Her hedefe ayrı çağrı (PostPeer hesap-bazlı yayınlar).
    for (const t of input.targets) {
      try {
        const res = await fetch(`${BASE}/posts`, {
          method: "POST",
          headers: this.headers(),
          body: JSON.stringify({
            accountId: t.providerAccountId,
            caption: t.caption,
            media: input.mediaUrls,
          }),
        });
        if (!res.ok) {
          const msg = await res.text();
          results.push({ accountId: t.accountId, ok: false, error: msg });
          continue;
        }
        const data = await res.json();
        results.push({
          accountId: t.accountId,
          ok: true,
          remoteId: data.id,
          remoteUrl: data.url,
        });
      } catch (e) {
        results.push({
          accountId: t.accountId,
          ok: false,
          error: e instanceof Error ? e.message : "bilinmeyen hata",
        });
      }
    }
    return results;
  }
}

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
