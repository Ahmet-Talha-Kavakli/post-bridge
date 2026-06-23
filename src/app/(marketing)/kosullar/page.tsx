import type { Metadata } from "next";
import { LegalPage, LegalList } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Kullanım Koşulları | Postly",
  description:
    "Postly hizmetini kullanırken geçerli olan kurallar: hesabın, içeriğin, sosyal hesap bağlantıların, ödeme ve sorumluluk koşulları.",
};

export default function KosullarPage() {
  return (
    <LegalPage
      eyebrow="Yasal"
      title="Kullanım Koşulları"
      updated="19 Haziran 2026"
      intro="Bu koşullar, Postly hizmetini kullanımını düzenler. Hizmeti kullanarak bu koşulları kabul etmiş sayılırsın. Lütfen dikkatlice oku."
      sections={[
        {
          h: "1. Hizmetin tanımı",
          body: (
            <p>
              Postly; birden çok sosyal medya platformu için içerik üretmeni,
              planlamanı, yayınlamanı, etkileşimleri yönetmeni ve performansı
              ölçmeni sağlayan bir araçtır. Hizmetin kapsamını zaman zaman
              güncelleyebiliriz.
            </p>
          ),
        },
        {
          h: "2. Hesabın",
          body: (
            <LegalList
              items={[
                "Hesabını oluştururken doğru ve güncel bilgi vermekle yükümlüsün,",
                "Hesabının güvenliğinden ve şifrenin gizliliğinden sen sorumlusun,",
                "Hesabını başkasına devredemez, izinsiz şekilde paylaşamazsın,",
                "13 yaşından küçükler hizmeti kullanamaz.",
              ]}
            />
          ),
        },
        {
          h: "3. Bağlı sosyal hesaplar",
          body: (
            <p>
              Postly üzerinden yönettiğin her sosyal platform, kendi kullanım
              koşullarına ve API kurallarına tabidir. Bu platformların kurallarına
              uymak senin sorumluluğundadır. Bir platformun politikası gereği
              hesabının kısıtlanmasından Postly sorumlu tutulamaz.
            </p>
          ),
        },
        {
          h: "4. İçeriğin",
          body: (
            <>
              <p>
                Postly üzerinden oluşturduğun ve yayınladığın tüm içerik sana
                aittir. İçeriğinden ve yasalara uygunluğundan yalnızca sen
                sorumlusun. Hizmeti kullanırken şunları yapmamayı kabul edersin:
              </p>
              <LegalList
                items={[
                  "Yasa dışı, telif hakkı ihlali içeren veya nefret söylemi barındıran içerik yayınlamak,",
                  "Spam, yanıltıcı veya otomatik kötüye kullanım faaliyetleri yürütmek,",
                  "Hizmetin altyapısına zarar vermek veya yetkisiz erişim denemek.",
                ]}
              />
              <p>
                Bu kuralları ihlal eden içerikleri yayından kaldırma ve hesabını
                askıya alma hakkımızı saklı tutarız.
              </p>
            </>
          ),
        },
        {
          h: "5. Ödeme ve abonelik",
          body: (
            <p>
              Ücretli planlarda ücret, seçtiğin döneme (aylık/yıllık) göre peşin
              tahsil edilir. Aboneliğini dilediğin an iptal edebilirsin; iptal
              dönem sonunda geçerli olur ve otomatik yenileme durur. Yasal
              gereklilikler saklı kalmak kaydıyla geçmiş dönem ücretleri iade
              edilmez.
            </p>
          ),
        },
        {
          h: "6. Hizmetin kullanılabilirliği",
          body: (
            <p>
              Hizmeti kesintisiz ve hatasız sunmak için çalışırız ancak bunu
              garanti edemeyiz. Bakım, güncelleme veya öngörülemeyen sebeplerle
              hizmette geçici kesintiler olabilir.
            </p>
          ),
        },
        {
          h: "7. Sorumluluğun sınırlandırılması",
          body: (
            <p>
              Hizmet &ldquo;olduğu gibi&rdquo; sunulur. Yürürlükteki yasaların
              izin verdiği azami ölçüde, hizmeti kullanmandan doğan dolaylı veya
              arızi zararlardan sorumlu değiliz.
            </p>
          ),
        },
        {
          h: "8. Fesih",
          body: (
            <p>
              Hesabını dilediğin an kapatabilirsin. Bu koşulların ihlali hâlinde
              biz de hesabını askıya alabilir veya sonlandırabiliriz.
            </p>
          ),
        },
        {
          h: "9. Değişiklikler ve iletişim",
          body: (
            <p>
              Bu koşulları güncelleyebiliriz; önemli değişikliklerde seni
              bilgilendiririz. Sorularını{" "}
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
      ]}
    />
  );
}
