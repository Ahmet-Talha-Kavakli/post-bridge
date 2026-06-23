import type { Metadata } from "next";
import { LegalPage, LegalList } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Çerez Politikası | Postly",
  description:
    "Postly'nin hangi çerezleri kullandığını, neden kullandığını ve çerez tercihlerini nasıl yönetebileceğini açıklayan çerez politikası.",
};

export default function CerezlerPage() {
  return (
    <LegalPage
      eyebrow="Yasal"
      title="Çerez Politikası"
      updated="19 Haziran 2026"
      intro="Bu politika, Postly web sitesinde ve uygulamasında çerezleri ve benzer teknolojileri nasıl kullandığımızı açıklar. Çerezler, tarayıcının cihazına kaydedilen küçük metin dosyalarıdır."
      sections={[
        {
          h: "1. Çerez nedir?",
          body: (
            <p>
              Çerezler; bir siteyi ziyaret ettiğinde tarayıcının tarafından
              cihazına kaydedilen küçük dosyalardır. Oturumunu hatırlamak,
              tercihlerini saklamak ve hizmeti iyileştirmek için kullanılırlar.
            </p>
          ),
        },
        {
          h: "2. Kullandığımız çerez türleri",
          body: (
            <LegalList
              items={[
                <>
                  <strong>Zorunlu çerezler:</strong> oturum açma, güvenlik ve
                  temel işlevler için gereklidir; bunlar olmadan hizmet
                  çalışmaz.
                </>,
                <>
                  <strong>Tercih çerezleri:</strong> dil, tema gibi seçimlerini
                  hatırlar.
                </>,
                <>
                  <strong>Analitik çerezler:</strong> hizmeti nasıl
                  kullandığını anlamak ve geliştirmek için anonimleştirilmiş
                  kullanım verisi toplar.
                </>,
              ]}
            />
          ),
        },
        {
          h: "3. Üçüncü taraf çerezleri",
          body: (
            <p>
              Ödeme, analitik veya sosyal platform entegrasyonları gibi bazı
              hizmetler kendi çerezlerini yerleştirebilir. Bu çerezler ilgili
              üçüncü tarafın gizlilik politikasına tabidir.
            </p>
          ),
        },
        {
          h: "4. Çerezleri yönetme",
          body: (
            <p>
              Tarayıcı ayarlarından çerezleri silebilir veya engelleyebilirsin.
              Ancak zorunlu çerezleri engellersen hizmetin bazı bölümleri düzgün
              çalışmayabilir. Çoğu tarayıcı, çerez tercihlerini ayarlar
              menüsünden yönetmene olanak tanır.
            </p>
          ),
        },
        {
          h: "5. Değişiklikler",
          body: (
            <p>
              Bu çerez politikasını zaman zaman güncelleyebiliriz. Güncel sürüm
              her zaman bu sayfada yayımlanır. Sorularını{" "}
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
