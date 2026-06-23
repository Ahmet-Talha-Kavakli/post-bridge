"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { Badge } from "@/components/ui/badge";
import { CtaBlock } from "@/components/marketing/cta";
import { POSTS, CATEGORIES, type Post } from "@/lib/blog";

function AuthorRow({ post, className = "" }: { post: Post; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <Image
        src={post.author.avatar}
        alt={post.author.name}
        width={32}
        height={32}
        className="h-8 w-8 rounded-full object-cover"
      />
      <div className="min-w-0">
        <div className="truncate text-[13.5px] font-semibold text-[var(--color-ink)]">
          {post.author.name}
        </div>
        <div className="flex items-center gap-1.5 text-[12.5px] text-[var(--color-ink-4)]">
          <span>{post.date}</span>
          <span className="text-[var(--color-line-2)]">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock size={12} weight="bold" />
            {post.readMin} dk
          </span>
        </div>
      </div>
    </div>
  );
}

export default function BlogPage() {
  const [active, setActive] = React.useState<string>("Tümü");

  const featured = POSTS[0];
  const rest = POSTS.slice(1);

  const filtered =
    active === "Tümü" ? rest : rest.filter((p) => p.category === active);

  return (
    <main>
      {/* ---- Page hero ---- */}
      <section className="relative overflow-hidden pb-10 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd_0%,#ffffff_55%)]" />
          <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        </div>
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="mx-auto max-w-3xl text-center">
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">Blog</div>
            <h1 className="h-display mt-3 text-[40px] text-[var(--color-ink)] sm:text-[58px]">
              Sosyal medyada büyüme rehberi
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
              Strateji, üretim ve ölçüm üzerine kısa ve gerçekten işe yarayan yazılar.
              İçeriğini daha az çabayla büyütmenin yolları.
            </p>
          </Reveal>

          {/* ---- Category chips ---- */}
          <Reveal delay={100} className="mt-9 flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((c) => {
              const on = c === active;
              return (
                <button
                  key={c}
                  onClick={() => setActive(c)}
                  className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors duration-200 ${
                    on
                      ? "bg-[var(--color-ink)] text-white"
                      : "bg-[var(--color-fill)] text-[var(--color-ink-3)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* ---- Featured post ---- */}
      {active === "Tümü" && (
        <section className="px-4 pb-4">
          <Reveal className="mx-auto max-w-6xl">
            <Link
              href={`/blog/${featured.slug}`}
              className="group grid overflow-hidden rounded-[28px] border border-[var(--color-line-2)] bg-white transition-all duration-500 [transition-timing-function:var(--ease-apple)] hover:shadow-[var(--shadow-lg)] lg:grid-cols-2"
            >
              <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto">
                <Image
                  src={featured.cover}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 [transition-timing-function:var(--ease-apple)] group-hover:scale-[1.03]"
                  priority
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
                <div className="flex items-center gap-2">
                  <Badge tone="blue">{featured.category}</Badge>
                  <span className="text-[12.5px] font-semibold text-[var(--color-ink-4)]">
                    Öne çıkan
                  </span>
                </div>
                <h2 className="h-tight text-[26px] font-bold text-[var(--color-ink)] sm:text-[34px]">
                  {featured.title}
                </h2>
                <p className="text-[16px] leading-[1.6] text-[var(--color-ink-3)]">
                  {featured.excerpt}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <AuthorRow post={featured} />
                  <span className="hidden items-center gap-1.5 text-[14px] font-semibold text-[var(--color-accent-ink)] transition-transform group-hover:translate-x-0.5 sm:inline-flex">
                    Oku
                    <ArrowRight size={16} weight="bold" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        </section>
      )}

      {/* ---- Grid ---- */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl">
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-[16px] text-[var(--color-ink-4)]">
              Bu kategoride henüz yazı yok.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post, i) => (
                <Reveal key={post.slug} delay={(i % 3) * 80}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-[var(--color-line-2)] bg-white transition-all duration-500 [transition-timing-function:var(--ease-apple)] hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image
                        src={post.cover}
                        alt={post.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 [transition-timing-function:var(--ease-apple)] group-hover:scale-[1.04]"
                      />
                      <div className="absolute left-3 top-3">
                        <Badge tone="blue">{post.category}</Badge>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="h-tight text-[18.5px] font-bold text-[var(--color-ink)]">
                        {post.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[14.5px] leading-[1.55] text-[var(--color-ink-3)]">
                        {post.excerpt}
                      </p>
                      <AuthorRow post={post} className="mt-5 pt-4 border-t border-[var(--color-line-2)]" />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <CtaBlock title="Postly'yi ücretsiz dene" />
    </main>
  );
}
