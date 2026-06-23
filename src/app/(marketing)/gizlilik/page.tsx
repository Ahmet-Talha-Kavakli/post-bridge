import type { Metadata } from "next";
import { LegalPage, LegalList } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Gizlilik Politikası | Postly",
  description:
    "Postly olarak hangi kişisel verileri topladığımızı, sosyal hesap bağlantılarını (OAuth) nasıl kullandığımızı ve KVKK kapsamındaki haklarını açıklıyoruz.",
};

export default function GizlilikPage() {
  return (
    <LegalPage
      eyebrow="Yasal"
      title="Gizlilik Politikası"
      updated="19 Haziran 2026"
      intro="Postly olarak gizliliğine önem veriyoruz. Bu politika; hangi kişisel verileri topladığımızı, bu verileri neden ve nasıl işlediğimizi, kimlerle paylaştığımızı ve 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamındaki haklarını açıklar."
      sections={[
        {
          h: "1. Veri sorumlusu",
          body: (
            <p>
              KVKK kapsamında veri sorumlusu Postly&apos;dir. Kişisel verilerinin
              işlenmesine ilişkin sorularını{" "}
              <a
                href="mailto:merhaba@postly.app"
                className="font-semibold text-[var(--color-accent-ink)] hover:underline"
              >
                merhaba@postly.app
              </a>{" "}
              adresine iletebilirsin.
            </p>
          ),
        },
        {
          h: "2. Topladığımız veriler",
          body: (
            <>
              <p>Hizmeti sunabilmek için aşağıdaki verileri işliyoruz:</p>
              <LegalList
                items={[
                  <>
                    <strong>Hesap bilgileri:</strong> ad, e-posta adresi ve
                    şifrelenmiş parola.
                  </>,
                  <>
                    <strong>Bağlı sosyal hesaplar:</strong> yetkilendirdiğin
                    platformların kullanıcı adı, profil bilgisi ve yayın için
                    gereken erişim (OAuth) jetonları.
                  </>,
                  <>
                    <strong>İçerik verileri:</strong> oluşturduğun gönderiler,
                    görseller, planlanan paylaşımlar ve taslaklar.
                  </>,
                  <>
                    <strong>Kullanım ve cihaz verileri:</strong> oturum
                    bilgileri, IP adresi, tarayıcı/cihaz türü ve hizmeti nasıl
                    kullandığına dair teknik kayıtlar.
                  </>,
                  <>
                    <strong>Ödeme verileri:</strong> faturalandırma için gereken
                    bilgiler; kart verileri doğrudan ödeme sağlayıcısı tarafından
                    işlenir, biz kart numaranı saklamayız.
                  </>,
                ]}
              />
            </>
          ),
        },
        {
          h: "3. Sosyal hesap bağlantıları ve OAuth jetonları",
          body: (
            <p>
              Bir sosyal medya hesabını bağladığında, ilgili platformun resmi
              API&apos;si üzerinden güvenli OAuth akışıyla yetkilendirme alırız.
              Şifreni hiçbir zaman görmeyiz veya saklamayız; yalnızca yayınlama
              ve hesap yönetimi için gereken erişim jetonlarını şifreli olarak
              saklarız. Bir hesabın bağlantısını dilediğin an kaldırabilirsin;
              bağlantı kalktığında ilgili jetonlar sistemlerimizden silinir.
            </p>
          ),
        },
        {
          h: "4. Verileri işleme amaçlarımız",
          body: (
            <LegalList
              items={[
                "Hizmeti sağlamak, içeriklerini planlamak ve yayınlamak,",
                "Hesabını oluşturmak, güvenliğini sağlamak ve destek vermek,",
                "Hizmeti iyileştirmek ve performansı ölçmek,",
                "Faturalandırma ve yasal yükümlülükleri yerine getirmek,",
                "İzin verdiğin ölçüde ürün güncellemeleri hakkında bilgilendirmek.",
              ]}
            />
          ),
        },
        {
          h: "5. Verilerin paylaşımı",
          body: (
            <p>
              Kişisel verilerini satmayız. Verileri yalnızca; hizmeti sunmak için
              çalıştığımız altyapı ve barındırma sağlayıcıları, ödeme sağlayıcısı
              ve içeriğini yayınlamak için yetkilendirdiğin sosyal platformlarla,
              ya da yasal bir zorunluluk hâlinde yetkili mercilerle paylaşırız.
            </p>
          ),
        },
        {
          h: "6. Saklama süresi",
          body: (
            <p>
              Verilerini, hesabın aktif olduğu sürece ve hizmeti sunmak için
              gerekli olduğu müddetçe saklarız. Hesabını sildiğinde, yasal saklama
              yükümlülükleri saklı kalmak kaydıyla kişisel verilerini makul bir
              süre içinde sileriz veya anonim hâle getiririz.
            </p>
          ),
        },
        {
          h: "7. Güvenlik",
          body: (
            <p>
              Verilerini korumak için şifreleme, erişim kontrolleri ve aktarımda
              TLS gibi teknik ve idari tedbirler uygularız. Hassas veriler
              (OAuth jetonları dâhil) şifreli olarak saklanır.
            </p>
          ),
        },
        {
          h: "8. KVKK kapsamındaki haklar",
          body: (
            <>
              <p>KVKK&apos;nın 11. maddesi uyarınca aşağıdaki haklara sahipsin:</p>
              <LegalList
                items={[
                  "Kişisel verilerinin işlenip işlenmediğini öğrenme,",
                  "İşlenmişse buna ilişkin bilgi talep etme,",
                  "İşlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme,",
                  "Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme,",
                  "Verilerinin silinmesini veya yok edilmesini isteme,",
                  "İşlemenin hukuka aykırı olması hâlinde itiraz etme.",
                ]}
              />
              <p>
                Bu haklarını kullanmak için{" "}
                <a
                  href="mailto:merhaba@postly.app"
                  className="font-semibold text-[var(--color-accent-ink)] hover:underline"
                >
                  merhaba@postly.app
                </a>{" "}
                adresine yazman yeterli.
              </p>
            </>
          ),
        },
        {
          h: "9. Değişiklikler",
          body: (
            <p>
              Bu politikayı zaman zaman güncelleyebiliriz. Önemli bir değişiklik
              olduğunda seni bilgilendirir, sayfanın üstündeki güncelleme tarihini
              yenileriz.
            </p>
          ),
        },
      ]}
    />
  );
}
