import type { Metadata } from "next";
import Link from "next/link";
import {
  Rocket,
  Code,
  Robot,
  Key,
  WebhooksLogo,
  ArrowRight,
  Terminal,
} from "@phosphor-icons/react/dist/ssr";
import { CodeBlock } from "@/components/docs/code-block";
import { DocsPageHeader, DocsCta } from "@/components/docs/docs-shell";

export const metadata: Metadata = {
  title: "Geliştirici API'si — İçeriği koddan yönet | Postly",
  description:
    "Postly REST API ve MCP sunucusu. Sosyal hesaplarını listele, gönderi oluştur ve zamanla, analitiği çek — Bearer anahtarıyla, dakikada 120 istek. Hızlı başlangıç, referans ve örnek kodlar.",
  alternates: { canonical: "/docs" },
};

const CARDS = [
  {
    href: "/docs#hizli-baslangic",
    icon: Rocket,
    title: "Hızlı Başlangıç",
    desc: "Anahtarını al, ilk isteği beş dakikada gönder.",
  },
  {
    href: "/docs/rest",
    icon: Code,
    title: "REST API Referansı",
    desc: "Hesaplar, gönderiler ve analitik için tüm uç noktalar.",
  },
  {
    href: "/docs/mcp",
    icon: Robot,
    title: "MCP Sunucusu",
    desc: "AI ajanları Postly'yi araç olarak kullansın.",
    badge: "Nadir",
  },
  {
    href: "/docs#kimlik-dogrulama",
    icon: Key,
    title: "Kimlik Doğrulama",
    desc: "Bearer anahtarı, yetki kapsamları ve istek limiti.",
  },
  {
    href: "/docs#webhooks",
    icon: WebhooksLogo,
    title: "Webhooks",
    desc: "Gönderi yayınlandığında olay bildirimi al.",
    badge: "Yakında",
  },
];

const QUICKSTART = `# 1. Anahtarını panelden al: Ayarlar → Geliştirici
export POSTLY_KEY="pk_live_xxx"

# 2. Bağlı hesaplarını listele
curl https://postly.app/api/v1/accounts \\
  -H "Authorization: Bearer $POSTLY_KEY"

# 3. Bir gönderi zamanla
curl -X POST https://postly.app/api/v1/posts \\
  -H "Authorization: Bearer $POSTLY_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"caption":"Merhaba dünya","account_ids":["acc_123"]}'`;

export default function Page() {
  return (
    <div className="max-w-[760px]">
      <DocsPageHeader
        crumb="Genel Bakış"
        badge="REST API · MCP · v1"
        title={
          <>
            Postly Geliştirici API&apos;si —{" "}
            <span className="text-grad">içeriği koddan yönet.</span>
          </>
        }
        desc={
          <>
            Sosyal hesaplarını oku, gönderi oluştur ve zamanla, analitiği çek. Düz
            bir REST API ve AI ajanları için bir MCP sunucusu. Mock değil — panelinle
            aynı veritabanına bağlanır.
          </>
        }
      />

      {/* cards */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        {CARDS.map((c) => (
          <Link
            key={c.title}
            href={c.href}
            className="group relative flex flex-col rounded-[18px] border border-[var(--color-line-2)] bg-white p-5 transition-all hover:border-[var(--color-line)] hover:shadow-[var(--shadow-md)]"
          >
            <div className="flex items-center justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--color-accent)_12%,white)]">
                <c.icon
                  size={22}
                  weight="fill"
                  className="text-[var(--color-accent)]"
                />
              </div>
              {c.badge && (
                <span className="rounded-full bg-[var(--color-fill)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--color-ink-3)]">
                  {c.badge}
                </span>
              )}
            </div>
            <h2 className="mt-4 text-[16.5px] font-bold text-[var(--color-ink)]">
              {c.title}
            </h2>
            <p className="mt-1 flex-1 text-[14px] leading-[1.55] text-[var(--color-ink-3)]">
              {c.desc}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-[var(--color-accent-ink)]">
              Aç
              <ArrowRight
                size={14}
                weight="bold"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        ))}
      </div>

      {/* quickstart */}
      <section id="hizli-baslangic" className="scroll-mt-28 pt-16">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[var(--color-ink)]">
            <Terminal size={18} weight="fill" className="text-white" />
          </div>
          <h2 className="h-display text-[26px] text-[var(--color-ink)]">
            Hızlı başlangıç
          </h2>
        </div>
        <p className="mt-3 text-[16px] leading-[1.6] text-[var(--color-ink-3)]">
          Tek bir <span className="font-semibold text-[var(--color-ink)]">Bearer</span>{" "}
          anahtarıyla başlarsın. Tabanı{" "}
          <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
            https://postly.app/api/v1
          </code>
          , kimlik her istekte{" "}
          <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
            Authorization
          </code>{" "}
          başlığında.
        </p>
        <div className="mt-5">
          <CodeBlock code={QUICKSTART} lang="bash" title="quickstart.sh" />
        </div>
      </section>

      {/* auth */}
      <section id="kimlik-dogrulama" className="scroll-mt-28 pt-16">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[var(--color-ink)]">
            <Key size={18} weight="fill" className="text-white" />
          </div>
          <h2 className="h-display text-[26px] text-[var(--color-ink)]">
            Kimlik doğrulama
          </h2>
        </div>
        <div className="mt-4 space-y-3 text-[16px] leading-[1.65] text-[var(--color-ink-2)]">
          <p>
            Anahtarını panelden{" "}
            <span className="font-semibold text-[var(--color-ink)]">
              Ayarlar → Geliştirici
            </span>{" "}
            bölümünden oluşturursun. Canlı anahtarlar{" "}
            <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
              pk_live_
            </code>{" "}
            ile başlar ve her istekte Bearer başlığında gönderilir:
          </p>
        </div>
        <div className="mt-4">
          <CodeBlock
            code={`Authorization: Bearer pk_live_xxxxxxxxxxxxxxxxxxxx`}
            lang="http"
            title="header"
          />
        </div>
        <ul className="mt-5 space-y-2.5 text-[15px] leading-[1.6] text-[var(--color-ink-2)]">
          <li className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
            <span>
              <span className="font-semibold text-[var(--color-ink)]">
                İstek limiti:
              </span>{" "}
              dakikada 120 istek. Yanıtta{" "}
              <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
                X-RateLimit-Remaining
              </code>{" "}
              başlığını dönüyoruz.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
            <span>
              <span className="font-semibold text-[var(--color-ink)]">
                Yetki kapsamları:
              </span>{" "}
              okuma anahtarları yalnızca{" "}
              <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
                GET
              </code>{" "}
              yapar; gönderi oluşturmak{" "}
              <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
                write
              </code>{" "}
              kapsamı ister.
            </span>
          </li>
          <li className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
            <span>
              Anahtarını gizli tut. Sızarsa panelden iptal et — eski anahtar anında
              geçersiz olur.
            </span>
          </li>
        </ul>
        <p className="mt-5 text-[15px] text-[var(--color-ink-3)]">
          Tüm uç noktaların hatalarıyla birlikte tam dökümü için{" "}
          <Link
            href="/docs/rest"
            className="font-semibold text-[var(--color-accent-ink)] hover:underline"
          >
            REST API referansına
          </Link>{" "}
          bak.
        </p>
      </section>

      {/* webhooks */}
      <section id="webhooks" className="scroll-mt-28 pt-16">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[var(--color-ink)]">
            <WebhooksLogo size={18} weight="fill" className="text-white" />
          </div>
          <h2 className="h-display text-[26px] text-[var(--color-ink)]">Webhooks</h2>
          <span className="rounded-full bg-[var(--color-fill)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--color-ink-3)]">
            Yakında
          </span>
        </div>
        <p className="mt-3 text-[16px] leading-[1.65] text-[var(--color-ink-2)]">
          Bir gönderi yayınlandığında ya da bir hesap bağlantısı koptuğunda Postly
          senin uç noktana imzalı bir olay POST&apos;layacak (
          <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
            post.published
          </code>
          ,{" "}
          <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
            account.disconnected
          </code>
          ). Henüz yayında değil — dürüst olmak gerekirse şu an REST üzerinden
          yoklama (polling) yapman gerekiyor. Çıktığında burada belgeleyeceğiz.
        </p>
      </section>

      <DocsCta />
    </div>
  );
}
