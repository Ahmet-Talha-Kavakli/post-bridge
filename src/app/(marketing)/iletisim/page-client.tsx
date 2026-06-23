"use client";

import * as React from "react";
import Link from "next/link";
import {
  EnvelopeSimple,
  ChatCircleDots,
  MapPin,
  CheckCircle,
  ArrowRight,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { Button } from "@/components/ui/button";
import { CtaBlock } from "@/components/marketing/cta";
import {
  PlatformLogo,
  ALL_PLATFORMS,
} from "@/components/brand/platform-logos";

const inputCls =
  "h-12 w-full rounded-[12px] border border-[var(--color-line-2)] bg-white px-4 text-[15px] text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-ink-4)] focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--color-accent)_22%,transparent)]";

const labelCls = "mb-1.5 block text-[13.5px] font-semibold text-[var(--color-ink-2)]";

function InfoCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-[var(--color-line-2)] bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-[12px] bg-[var(--color-fill)] text-[var(--color-accent)]">
          {icon}
        </div>
        <h3 className="text-[16px] font-bold text-[var(--color-ink)]">{title}</h3>
      </div>
      <div className="mt-4 text-[15px] leading-[1.6] text-[var(--color-ink-3)]">
        {children}
      </div>
    </div>
  );
}

export default function IletisimPage() {
  const [sent, setSent] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      ad: String(fd.get("ad") ?? ""),
      email: String(fd.get("email") ?? ""),
      konu: String(fd.get("konu") ?? ""),
      mesaj: String(fd.get("mesaj") ?? ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? "Mesaj gönderilemedi.");
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Bir şeyler ters gitti. Lütfen tekrar dene.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      {/* ---- hero ---- */}
      <section className="relative overflow-hidden pb-8 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd_0%,#ffffff_55%)]" />
          <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        </div>
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="mx-auto max-w-3xl text-center">
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">İletişim</div>
            <h1 className="h-display mt-3 text-[40px] text-[var(--color-ink)] sm:text-[58px]">
              Bize ulaş
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
              Soru, geri bildirim ya da iş birliği — yaz, ekibimiz e-posta ile sana döner.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---- content ---- */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          {/* form */}
          <Reveal>
            <div className="rounded-[24px] border border-[var(--color-line-2)] bg-white p-7 sm:p-9">
              {sent ? (
                <div className="flex flex-col items-center py-14 text-center">
                  <div className="grid h-16 w-16 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-green)_15%,white)]">
                    <CheckCircle size={34} weight="fill" className="text-[var(--color-green)]" />
                  </div>
                  <h2 className="h-tight mt-5 text-[24px] font-bold text-[var(--color-ink)]">
                    Mesajın bize ulaştı
                  </h2>
                  <p className="mt-3 max-w-sm text-[16px] leading-[1.6] text-[var(--color-ink-3)]">
                    Teşekkürler! Mesajını aldık ve verdiğin e-posta adresinden
                    sana döneceğiz. Acil bir konuysa{" "}
                    <a
                      href="mailto:merhaba@postly.app"
                      className="font-semibold text-[var(--color-accent-ink)] hover:underline"
                    >
                      merhaba@postly.app
                    </a>{" "}
                    adresine de yazabilirsin.
                  </p>
                  <Button
                    variant="secondary"
                    className="mt-7"
                    onClick={() => setSent(false)}
                  >
                    Yeni mesaj gönder
                  </Button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ad" className={labelCls}>Ad Soyad</label>
                      <input id="ad" name="ad" required placeholder="Adın" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="email" className={labelCls}>E-posta</label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="sen@ornek.com"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="konu" className={labelCls}>Konu</label>
                    <select id="konu" name="konu" className={`${inputCls} appearance-none`}>
                      <option>Genel soru</option>
                      <option>Teknik destek</option>
                      <option>Faturalandırma</option>
                      <option>İş birliği</option>
                      <option>Basın</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="mesaj" className={labelCls}>Mesaj</label>
                    <textarea
                      id="mesaj"
                      name="mesaj"
                      required
                      rows={5}
                      placeholder="Nasıl yardımcı olabiliriz?"
                      className="w-full rounded-[12px] border border-[var(--color-line-2)] bg-white px-4 py-3 text-[15px] leading-[1.6] text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-ink-4)] focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--color-accent)_22%,transparent)]"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-[12px] border border-[color-mix(in_srgb,var(--color-red)_30%,white)] bg-[color-mix(in_srgb,var(--color-red)_8%,white)] px-4 py-3 text-[14px] text-[var(--color-red)]"
                    >
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    className="group w-full"
                    disabled={submitting}
                  >
                    {submitting ? "Gönderiliyor…" : "Gönder"}
                    <ArrowRight size={18} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
                  </Button>
                </form>
              )}
            </div>
          </Reveal>

          {/* info */}
          <Reveal delay={120} className="space-y-5">
            <InfoCard icon={<EnvelopeSimple size={20} weight="bold" />} title="E-posta">
              <a href="mailto:merhaba@postly.app" className="font-semibold text-[var(--color-accent-ink)] hover:underline">
                merhaba@postly.app
              </a>
              <p className="mt-1 text-[14px] text-[var(--color-ink-4)]">
                Genel sorular ve iş birlikleri için.
              </p>
            </InfoCard>

            <InfoCard icon={<ChatCircleDots size={20} weight="bold" />} title="Canlı destek">
              Hafta içi 09:00 – 18:00 (GMT+3)
              <p className="mt-1 text-[14px] text-[var(--color-ink-4)]">
                Uygulama içinden sohbetle anında ulaş.
              </p>
            </InfoCard>

            <InfoCard icon={<MapPin size={20} weight="bold" />} title="Ofis">
              İstanbul, Türkiye
              <p className="mt-1 text-[14px] text-[var(--color-ink-4)]">
                Uzaktan çalışan, dağıtık bir ekibiz.
              </p>
            </InfoCard>

            <div className="rounded-[20px] border border-[var(--color-line-2)] bg-white p-6">
              <h3 className="text-[16px] font-bold text-[var(--color-ink)]">Sosyal hesaplar</h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {ALL_PLATFORMS.map((p) => (
                  <PlatformLogo key={p} platform={p} size={38} />
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* SSS teaser */}
        <Reveal className="mx-auto mt-10 max-w-6xl">
          <Link
            href="/sss"
            className="group flex items-center justify-between gap-4 rounded-[20px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-6 transition-colors hover:bg-[var(--color-fill)]"
          >
            <div>
              <div className="text-[16px] font-bold text-[var(--color-ink)]">
                Yanıtı hemen mi istiyorsun?
              </div>
              <p className="mt-1 text-[14.5px] text-[var(--color-ink-3)]">
                En sık sorulan soruların yanıtları sıkça sorulanlar sayfasında.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-[var(--color-accent-ink)] transition-transform group-hover:translate-x-0.5">
              SSS'ye git
              <ArrowRight size={16} weight="bold" />
            </span>
          </Link>
        </Reveal>
      </section>

      <CtaBlock />
    </main>
  );
}
