import type {
  ConnectResult,
  Platform,
  PublishInput,
  PublishProvider,
  PublishResultItem,
} from "./types";

// Anahtar gerektirmeyen sağlayıcı. Akışı baştan sona çalıştırır:
// hesap bağlama anında "bağlı" olur, yayın anında "published" döner.
// Gerçek sağlayıcı (PostPeer vb.) yapılandırıldığında otomatik devre dışı kalır.

const SAMPLE_NAMES: Record<Platform, string> = {
  instagram: "mira.studyo",
  x: "mirastudyo",
  tiktok: "mira.studyo",
  youtube: "Mira Studyo",
  linkedin: "Mira Studyo",
  facebook: "Mira Studyo",
  threads: "mira.studyo",
  pinterest: "mirastudyo",
  bluesky: "mirastudyo.bsky.social",
};

export class MockProvider implements PublishProvider {
  readonly name = "mock";

  isConfigured() {
    return true;
  }

  async connect(platform: Platform, handle?: string): Promise<ConnectResult> {
    const h = handle?.replace(/^@/, "") || SAMPLE_NAMES[platform];
    return {
      account: {
        providerAccountId: `mock_${platform}_${Math.abs(hash(h))}`,
        handle: h,
        displayName: SAMPLE_NAMES[platform],
        followers: 2000 + (Math.abs(hash(h + platform)) % 60000),
      },
    };
  }

  async publish(input: PublishInput): Promise<PublishResultItem[]> {
    // Gerçek ağ gecikmesini taklit et ama her zaman başarılı dön.
    await new Promise((r) => setTimeout(r, 400));
    return input.targets.map((t) => ({
      accountId: t.accountId,
      ok: true,
      remoteId: `mock_${t.platform}_${input.postId.slice(0, 8)}`,
      remoteUrl: `https://${t.platform}.example/p/${input.postId.slice(0, 8)}`,
    }));
  }
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}
