// Sağlayıcıdan bağımsız yayın arayüzü.
// Tek bir .env değişkeniyle (PUBLISH_PROVIDER) hangi sağlayıcının kullanılacağı seçilir:
//   mock       → anahtar gerektirmez; akış tam çalışır (geliştirme/demo)
//   postpeer   → PostPeer (önerilen; ücretsiz tier, OAuth yönetimli)
//   outstand   → Outstand
//   postbridge → post-bridge API
// Yeni sağlayıcı eklemek = bu arayüzü uygulayan bir sınıf yazmak.

export type Platform =
  | "instagram"
  | "x"
  | "tiktok"
  | "youtube"
  | "linkedin"
  | "facebook"
  | "threads"
  | "pinterest"
  | "bluesky";

export interface PublishTarget {
  /** Postly'deki SocialAccount kimliği */
  accountId: string;
  platform: Platform;
  /** Sağlayıcıdaki hesap kimliği (OAuth sonrası) */
  providerAccountId?: string | null;
  /** Bu platform için özelleştirilmiş metin (yoksa ana caption) */
  caption: string;
}

export interface PublishInput {
  postId: string;
  mediaUrls: string[];
  targets: PublishTarget[];
}

export interface PublishResultItem {
  accountId: string;
  ok: boolean;
  remoteId?: string;
  remoteUrl?: string;
  error?: string;
}

export interface ConnectResult {
  /** Kullanıcının yönlendirileceği OAuth URL'i (managed sağlayıcılar) */
  authUrl?: string;
  /** Mock'ta doğrudan oluşturulan hesap */
  account?: {
    providerAccountId: string;
    handle: string;
    displayName: string;
    followers: number;
    avatarUrl?: string;
  };
}

export interface PublishProvider {
  readonly name: string;
  /** Anahtar/yapılandırma var mı? false ise UI "bağlantı bekliyor" gösterir. */
  isConfigured(): boolean;
  /** Bir hesabı bağlama akışını başlatır. */
  connect(platform: Platform, handle?: string): Promise<ConnectResult>;
  /** Gönderiyi hedeflere yayınlar. */
  publish(input: PublishInput): Promise<PublishResultItem[]>;
}
