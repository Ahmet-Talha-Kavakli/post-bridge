"use client";

import Image from "next/image";
import {
  MagnifyingGlass,
  Bell,
  Plus,
  Sparkle,
  Clock,
  TrendUp,
  Eye,
  Heart,
  CheckCircle,
  CalendarBlank,
  PaperPlaneTilt,
  SquaresFour,
  PencilSimpleLine,
  ChatCircleDots,
  ChartBar,
} from "@phosphor-icons/react";
import { PostlyMark } from "@/components/brand/logo";
import { PlatformLogo, ALL_PLATFORMS } from "@/components/brand/platform-logos";

/** High-fidelity real Postly app screenshot, rendered as live components
 *  inside a browser chrome. Sharp, light, Vercel/Linear-grade. */
export function AppPreview({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="overflow-hidden rounded-[16px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xl)]">
        {/* browser chrome */}
        <div className="flex items-center gap-2 border-b border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="mx-auto flex h-7 w-[280px] items-center justify-center gap-1.5 rounded-[7px] bg-white text-[12px] text-[var(--color-ink-4)] ring-1 ring-[var(--color-line-2)]">
            <span className="text-[var(--color-green)]">●</span> app.postly.app/komuta
          </div>
        </div>

        {/* app body */}
        <div className="flex h-[460px] text-left">
          {/* sidebar */}
          <div className="hidden w-[200px] shrink-0 flex-col border-r border-[var(--color-line-2)] bg-[var(--color-fill)] p-3 sm:flex">
            <div className="mb-4 flex items-center gap-2 px-1">
              <PostlyMark size={24} />
              <span className="text-[16px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">Postly</span>
            </div>
            <div className="mb-3 flex items-center gap-2 rounded-[10px] border border-[var(--color-line-2)] bg-white px-2.5 py-2">
              <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-[var(--color-ink)] text-[12px] font-bold text-white">M</div>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold text-[var(--color-ink)]">Mira Studyo</div>
                <div className="truncate text-[10.5px] text-[var(--color-ink-4)]">9 hesap</div>
              </div>
            </div>
            {[
              { icon: SquaresFour, label: "Komuta Merkezi", active: true },
              { icon: PencilSimpleLine, label: "İçerik Oluştur" },
              { icon: CalendarBlank, label: "Takvim" },
              { icon: ChatCircleDots, label: "Gelen Kutusu", badge: "7" },
              { icon: ChartBar, label: "Analitik" },
            ].map((it) => (
              <div
                key={it.label}
                className={`mb-0.5 flex items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-[13px] font-medium ${
                  it.active
                    ? "bg-white text-[var(--color-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                    : "text-[var(--color-ink-3)]"
                }`}
              >
                <it.icon size={17} weight={it.active ? "fill" : "regular"} className={it.active ? "text-[var(--color-accent)]" : "text-[var(--color-ink-4)]"} />
                <span className="flex-1">{it.label}</span>
                {it.badge && (
                  <span className="grid h-4 min-w-[16px] place-items-center rounded-full bg-[var(--color-red)] px-1 text-[10px] font-bold text-white">
                    {it.badge}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* main */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* topbar */}
            <div className="flex h-12 items-center gap-3 border-b border-[var(--color-line-2)] px-4">
              <div className="flex-1">
                <div className="text-[14px] font-bold text-[var(--color-ink)]">Komuta Merkezi</div>
              </div>
              <div className="hidden h-7 w-36 items-center gap-1.5 rounded-[8px] border border-[var(--color-line-2)] px-2.5 text-[var(--color-ink-4)] md:flex">
                <MagnifyingGlass size={13} />
                <span className="text-[11.5px]">Ara</span>
              </div>
              <Bell size={16} className="text-[var(--color-ink-3)]" />
              <div className="flex h-7 items-center gap-1 rounded-[8px] bg-[var(--color-accent)] px-2.5 text-[12px] font-semibold text-white">
                <Plus size={13} weight="bold" /> Yeni
              </div>
            </div>

            {/* content */}
            <div className="flex-1 space-y-3 overflow-hidden p-4">
              {/* AI strip */}
              <div className="flex items-center gap-3 rounded-[13px] bg-[var(--color-ink)] p-3">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-white/10">
                  <Sparkle size={16} weight="fill" className="text-[#5aa9f5]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold text-white">Bugün 2 gönderi yayında, 1&apos;i onay bekliyor.</div>
                  <div className="text-[11px] text-white/50">AI Komuta&apos;ya yaz: &ldquo;En iyi 3 Reels&apos;i yeniden paylaş&rdquo;</div>
                </div>
              </div>

              {/* stat cards */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { icon: Eye, k: "Erişim", v: "1,2M", d: "+34" },
                  { icon: Heart, k: "Etkileşim", v: "%6,8", d: "+12" },
                  { icon: PaperPlaneTilt, k: "Planlı", v: "18", d: "" },
                ].map((s) => (
                  <div key={s.k} className="rounded-[12px] border border-[var(--color-line-2)] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[var(--color-ink-4)]">{s.k}</span>
                      <s.icon size={14} className="text-[var(--color-ink-4)]" />
                    </div>
                    <div className="mt-1 flex items-end justify-between">
                      <span className="text-[20px] font-bold text-[var(--color-ink)]">{s.v}</span>
                      {s.d && (
                        <span className="mb-0.5 flex items-center gap-0.5 text-[11px] font-semibold text-[#1a7431]">
                          <TrendUp size={11} weight="bold" />{s.d}%
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* upcoming post row */}
              <div className="rounded-[13px] border border-[var(--color-line-2)] p-3">
                <div className="mb-2.5 text-[12.5px] font-bold text-[var(--color-ink)]">Yaklaşan gönderiler</div>
                {[
                  { img: "/gen/shot-fashion2.png", t: "Yeni sezon koleksiyonu", time: "Bugün 19:00", ps: ["instagram", "facebook", "pinterest"] as const },
                  { img: "/gen/content-coffee.png", t: "Kahve molası Reels", time: "Yarın 12:30", ps: ["tiktok", "instagram", "youtube"] as const },
                ].map((p) => (
                  <div key={p.t} className="flex items-center gap-2.5 py-1.5">
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[8px]">
                      <Image src={p.img} alt="" fill className="object-cover" sizes="36px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium text-[var(--color-ink)]">{p.t}</div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex -space-x-1">
                          {p.ps.map((pf) => (
                            <PlatformLogo key={pf} platform={pf} size={13} className="rounded-full ring-1 ring-white" />
                          ))}
                        </div>
                        <span className="flex items-center gap-0.5 text-[10.5px] text-[var(--color-ink-4)]">
                          <Clock size={10} /> {p.time}
                        </span>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--color-accent-ink)]">
                      Planlandı
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
