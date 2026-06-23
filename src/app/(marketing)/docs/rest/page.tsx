import type { Metadata } from "next";
import { CodeBlock, Code } from "@/components/docs/code-block";
import { EndpointCard } from "@/components/docs/endpoint-card";
import { DocsPageHeader, DocsCta } from "@/components/docs/docs-shell";
import { DocsToc } from "@/components/docs/docs-toc";

export const metadata: Metadata = {
  title: "REST API Referansı — Hesaplar, gönderiler, analitik | Postly",
  description:
    "Postly REST API uç noktaları: GET /accounts, GET /posts, POST /posts, GET /analytics. Bearer kimlik, dakikada 120 istek, kopyalanabilir curl örnekleri, örnek JSON yanıtları ve hata kodları.",
  alternates: { canonical: "/docs/rest" },
};

const TOC = [
  { id: "kimlik", label: "Kimlik & limitler" },
  { id: "hesaplar", label: "Hesaplar" },
  { id: "gonderiler", label: "Gönderiler" },
  { id: "analitik", label: "Analitik" },
  { id: "hatalar", label: "Hatalar" },
];

const ERRORS = [
  {
    status: "401",
    code: "unauthorized",
    desc: "API anahtarı eksik veya geçersiz.",
  },
  {
    status: "403",
    code: "forbidden",
    desc: "Anahtarın bu işlem için yetkisi yok (ör. okuma anahtarıyla yazma).",
  },
  {
    status: "422",
    code: "validation_error",
    desc: "Gövde geçersiz — ör. caption boş ya da account_id bulunamadı.",
  },
  {
    status: "429",
    code: "rate_limited",
    desc: "Dakikada 120 isteği aştın. Retry-After başlığını bekle.",
  },
];

export default function Page() {
  return (
    <div className="flex gap-10">
      <div className="min-w-0 max-w-[760px] flex-1">
        <DocsPageHeader
          crumb="REST API Referansı"
          badge="Taban · https://postly.app/api/v1"
          title={
            <>
              REST API <span className="text-grad">referansı</span>
            </>
          }
          desc={
            <>
              Dört uç nokta: hesapları oku, gönderileri listele, gönderi oluştur ve
              zamanla, özet analitiği çek. Her yanıt bir <Code>data</Code> zarfı
              döner; tüm tarihler ISO 8601.
            </>
          }
        />

        {/* auth summary */}
        <section id="kimlik" className="scroll-mt-28">
          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-5 sm:p-6">
            <h2 className="text-[15px] font-bold text-[var(--color-ink)]">
              Kimlik & limitler
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--color-ink-2)]">
              Her istek bir Bearer anahtarı taşır. Anahtarını panelden{" "}
              <span className="font-semibold text-[var(--color-ink)]">
                Ayarlar → Geliştirici
              </span>{" "}
              bölümünden al. İstek limiti{" "}
              <span className="font-semibold text-[var(--color-ink)]">
                dakikada 120
              </span>
              ; kalan kota her yanıtta <Code>X-RateLimit-Remaining</Code> başlığında
              döner.
            </p>
            <div className="mt-4">
              <CodeBlock
                code={`Authorization: Bearer pk_live_xxxxxxxxxxxxxxxxxxxx`}
                lang="http"
                title="header"
              />
            </div>
          </div>
        </section>

        {/* endpoints */}
        <div className="space-y-8 pt-12">
          <div id="hesaplar" className="scroll-mt-28">
            <EndpointCard
              method="GET"
              path="/api/v1/accounts"
              title="Bağlı hesapları listele"
              desc="Markaya bağlı tüm sosyal medya hesaplarını döner."
              curl={`curl https://postly.app/api/v1/accounts \\
  -H "Authorization: Bearer pk_live_xxx"`}
              response={`{
  "data": [
    {
      "id": "acc_123",
      "platform": "instagram",
      "handle": "@markam",
      "display_name": "Markam",
      "followers": 18450,
      "status": "connected",
      "connected_at": "2026-05-02T09:12:00.000Z"
    }
  ]
}`}
            />
          </div>

          <div id="gonderiler" className="scroll-mt-28 space-y-8">
            <EndpointCard
              method="GET"
              path="/api/v1/posts"
              title="Gönderileri listele"
              desc="Gönderileri zamanlama tarihine göre döner. status ile filtrelenir (en fazla 100 kayıt)."
              params={[
                {
                  name: "status",
                  type: "string",
                  desc: "Filtre: scheduled, published veya draft. Boş bırakılırsa tümü.",
                },
              ]}
              curl={`curl "https://postly.app/api/v1/posts?status=scheduled" \\
  -H "Authorization: Bearer pk_live_xxx"`}
              response={`{
  "data": [
    {
      "id": "post_789",
      "caption": "Yeni koleksiyon yayında",
      "status": "scheduled",
      "scheduled_at": "2026-06-20T15:00:00.000Z",
      "published_at": null,
      "platforms": ["instagram", "tiktok"],
      "metrics": { "likes": 0, "comments": 0, "reach": 0 }
    }
  ]
}`}
            />

            <EndpointCard
              method="POST"
              path="/api/v1/posts"
              title="Gönderi oluştur veya zamanla"
              desc="scheduled_at verilirse gönderi zamanlanır, verilmezse taslak olarak kaydedilir. write kapsamı gerektirir."
              responseLabel="201 Created"
              params={[
                {
                  name: "caption",
                  type: "string",
                  required: true,
                  desc: "Gönderi metni. Boş olamaz.",
                },
                {
                  name: "account_ids",
                  type: "string[]",
                  desc: "Hedef hesap kimlikleri. Hepsi markana ait olmalı.",
                },
                {
                  name: "scheduled_at",
                  type: "string (ISO 8601)",
                  desc: "Yayın zamanı. Verilmezse taslak (draft) olur.",
                },
                {
                  name: "media_urls",
                  type: "string[]",
                  desc: "Görsel/video URL'leri.",
                },
              ]}
              curl={`curl -X POST https://postly.app/api/v1/posts \\
  -H "Authorization: Bearer pk_live_xxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "caption": "Yeni koleksiyon yayında",
    "account_ids": ["acc_123"],
    "scheduled_at": "2026-06-20T15:00:00.000Z",
    "media_urls": ["https://cdn.postly.app/x.jpg"]
  }'`}
              response={`{
  "data": {
    "id": "post_789",
    "caption": "Yeni koleksiyon yayında",
    "status": "scheduled",
    "scheduled_at": "2026-06-20T15:00:00.000Z"
  }
}`}
            />
          </div>

          <div id="analitik" className="scroll-mt-28">
            <EndpointCard
              method="GET"
              path="/api/v1/analytics"
              title="Özet analitiği çek"
              desc="Marka geneli özet metrikler: takipçi, toplam erişim, etkileşim oranı ve sayımlar."
              curl={`curl https://postly.app/api/v1/analytics \\
  -H "Authorization: Bearer pk_live_xxx"`}
              response={`{
  "data": {
    "followers": 42180,
    "total_reach": 318900,
    "engagement_rate": 4.27,
    "published": 142,
    "scheduled": 8,
    "accounts": 5
  }
}`}
            />
          </div>
        </div>

        {/* errors */}
        <section id="hatalar" className="scroll-mt-28 pt-16">
          <h2 className="h-display text-[26px] text-[var(--color-ink)]">Hatalar</h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[var(--color-ink-3)]">
            Tüm hatalar aynı şekli taşır:{" "}
            <Code>{`{ "error": { "code", "message" } }`}</Code>. HTTP durum kodu da
            ona göre döner.
          </p>
          <div className="mt-5">
            <CodeBlock
              code={`{
  "error": {
    "code": "validation_error",
    "message": "caption alanı zorunludur."
  }
}`}
              lang="json"
              title="error.json"
            />
          </div>
          <div className="mt-5 overflow-hidden rounded-[14px] border border-[var(--color-line-2)]">
            <table className="w-full border-collapse text-left text-[14.5px]">
              <thead>
                <tr className="bg-[var(--color-fill-2)] text-[12.5px] uppercase tracking-[0.04em] text-[var(--color-ink-4)]">
                  <th className="px-4 py-2.5 font-semibold">HTTP</th>
                  <th className="px-4 py-2.5 font-semibold">code</th>
                  <th className="px-4 py-2.5 font-semibold">Anlamı</th>
                </tr>
              </thead>
              <tbody>
                {ERRORS.map((e) => (
                  <tr
                    key={e.status}
                    className="border-t border-[var(--color-line-2)] align-top"
                  >
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px] font-semibold text-[var(--color-ink)]">
                      {e.status}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <Code>{e.code}</Code>
                    </td>
                    <td className="px-4 py-2.5 text-[var(--color-ink-2)]">
                      {e.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <DocsCta />
      </div>

      <DocsToc items={TOC} />
    </div>
  );
}
