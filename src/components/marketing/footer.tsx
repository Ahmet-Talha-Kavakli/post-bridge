import Link from "next/link";
import { PostlyLogo } from "@/components/brand/logo";
import { PlatformLogo, ALL_PLATFORMS } from "@/components/brand/platform-logos";

const COLS = [
  {
    h: "Ürün",
    links: [
      { l: "Özellikler", href: "/ozellikler" },
      { l: "Entegrasyonlar", href: "/entegrasyonlar" },
      { l: "Fiyatlandırma", href: "/fiyatlandirma" },
      { l: "Yenilikler", href: "/blog" },
    ],
  },
  {
    h: "Çözümler",
    links: [
      { l: "Yaratıcılar", href: "/ozellikler#studyo" },
      { l: "Ajanslar", href: "/ozellikler#ekip" },
      { l: "Küçük işletmeler", href: "/ozellikler#takvim" },
      { l: "Markalar", href: "/ozellikler#analitik" },
    ],
  },
  {
    h: "Şirket",
    links: [
      { l: "Hakkımızda", href: "/hakkimizda" },
      { l: "Blog", href: "/blog" },
      { l: "İletişim", href: "/iletisim" },
      { l: "SSS", href: "/sss" },
    ],
  },
  {
    h: "Kaynaklar",
    links: [
      { l: "Ücretsiz araçlar", href: "/araclar" },
      { l: "Yardım merkezi", href: "/sss" },
      { l: "Geliştirici API", href: "/docs" },
      { l: "Topluluk", href: "/iletisim" },
      { l: "Durum", href: "/iletisim" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-line-2)] bg-[var(--color-fill-2)] py-14">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <PostlyLogo />
            <p className="mt-4 max-w-xs text-[14.5px] leading-[1.6] text-[var(--color-ink-3)]">
              Tek panelden tüm sosyal medyan. Planla, üret, ölç, etkileşime geç —
              hepsi tek yerde.
            </p>
            <div className="mt-5 flex gap-2">
              {ALL_PLATFORMS.slice(0, 6).map((p) => (
                <PlatformLogo key={p} platform={p} size={28} />
              ))}
            </div>
          </div>
          {COLS.map((col) => (
            <div key={col.h}>
              <div className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink-4)]">
                {col.h}
              </div>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.l}>
                    <Link
                      href={l.href}
                      className="text-[14.5px] text-[var(--color-ink-2)] transition-colors hover:text-[var(--color-ink)]"
                    >
                      {l.l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--color-line-2)] pt-6 sm:flex-row">
          <p className="text-[13px] text-[var(--color-ink-4)]">
            © 2026 Postly. Tüm hakları saklıdır.
          </p>
          <div className="flex gap-5 text-[13px] text-[var(--color-ink-4)]">
            <Link href="/gizlilik" className="hover:text-[var(--color-ink-2)]">Gizlilik</Link>
            <Link href="/kosullar" className="hover:text-[var(--color-ink-2)]">Koşullar</Link>
            <Link href="/cerezler" className="hover:text-[var(--color-ink-2)]">Çerezler</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
