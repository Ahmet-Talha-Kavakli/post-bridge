"use client";

import Image from "next/image";
import {
  Sparkle,
  ChatCircleDots,
  Heart,
  ChatCircle,
  ShareNetwork,
  TrendUp,
  MagicWand,
  Image as ImageIcon,
  PaperPlaneTilt,
} from "@phosphor-icons/react";
import {
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
} from "@/components/brand/platform-logos";

/* ---------------- Calendar mockup ---------------- */
export function CalendarMockup() {
  const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  const items: Record<number, { c: string; label: string }[]> = {
    0: [{ c: "#0071e3", label: "Reels" }],
    1: [{ c: "#34c759", label: "Carousel" }, { c: "#af52de", label: "X" }],
    3: [{ c: "#ff9500", label: "TikTok" }],
    4: [{ c: "#0071e3", label: "IG" }, { c: "#ff3b30", label: "YT" }],
    6: [{ c: "#34c759", label: "Story" }],
  };
  return (
    <div className="rounded-[22px] border border-[var(--color-line-2)] bg-white p-5 shadow-[var(--shadow-lg)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-[15px] font-bold text-[var(--color-ink)]">Haziran 2026</div>
          <div className="text-[12px] text-[var(--color-ink-4)]">18 gönderi planlandı</div>
        </div>
        <div className="flex gap-1">
          <span className="rounded-full bg-[var(--color-fill)] px-3 py-1 text-[12px] font-medium text-[var(--color-ink-3)]">Hafta</span>
          <span className="rounded-full bg-[var(--color-ink)] px-3 py-1 text-[12px] font-medium text-white">Ay</span>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d) => (
          <div key={d} className="pb-1 text-center text-[11px] font-semibold text-[var(--color-ink-4)]">{d}</div>
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="min-h-[64px] rounded-[10px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-1.5"
          >
            <div className="mb-1 text-[11px] font-medium text-[var(--color-ink-4)]">{16 + i}</div>
            <div className="flex flex-col gap-1">
              {(items[i] ?? []).map((it, j) => (
                <div
                  key={j}
                  className="truncate rounded-[5px] px-1.5 py-0.5 text-[9px] font-semibold text-white"
                  style={{ background: it.c }}
                >
                  {it.label}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] px-3 py-2.5">
        <Sparkle size={15} weight="fill" className="shrink-0 text-[var(--color-accent)]" />
        <span className="text-[12.5px] text-[var(--color-accent-ink)]">
          Çarşamba boş görünüyor — kuyruğundaki 3 içerikten birini önereyim mi?
        </span>
      </div>
    </div>
  );
}

/* ---------------- AI Studio mockup ---------------- */
export function AiStudioMockup() {
  return (
    <div className="rounded-[22px] border border-[var(--color-line-2)] bg-white p-5 shadow-[var(--shadow-lg)]">
      <div className="mb-4 flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-[9px] bg-[var(--color-ink)]">
          <MagicWand size={17} weight="fill" className="text-white" />
        </div>
        <div className="text-[15px] font-bold text-[var(--color-ink)]">AI Görsel Stüdyo</div>
      </div>

      <div className="rounded-[12px] bg-[var(--color-fill)] px-3.5 py-3 text-[13.5px] text-[var(--color-ink-2)]">
        &ldquo;Minimal kahve dükkanı için sıcak tonlu, üstten çekim bir Reels kapağı&rdquo;
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {["content-coffee", "content-food", "content-product"].map((src) => (
          <div key={src} className="relative aspect-square overflow-hidden rounded-[12px]">
            <Image src={`/gen/${src}.png`} alt="" fill className="object-cover" sizes="120px" />
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[12px] text-[var(--color-ink-4)]">
          <ImageIcon size={14} /> 3 varyasyon · marka tonuna uygun
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--color-accent)] px-3 py-1.5 text-[12.5px] font-semibold text-white">
          <PaperPlaneTilt size={13} weight="fill" /> Composer&apos;a ekle
        </button>
      </div>
    </div>
  );
}

/* ---------------- Analytics mockup ---------------- */
export function AnalyticsMockup() {
  const bars = [40, 55, 48, 70, 62, 85, 78, 96];
  return (
    <div className="rounded-[22px] border border-[var(--color-line-2)] bg-white p-5 shadow-[var(--shadow-lg)]">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-[15px] font-bold text-[var(--color-ink)]">Erişim · Son 14 gün</div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-green)_14%,white)] px-2.5 py-1 text-[12px] font-semibold text-[#1a7431]">
          <TrendUp size={13} weight="bold" /> %34
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { k: "Toplam erişim", v: "1,2M" },
          { k: "Etkileşim", v: "%6,8" },
          { k: "Yeni takipçi", v: "+4.210" },
        ].map((s) => (
          <div key={s.k} className="rounded-[12px] bg-[var(--color-fill-2)] p-3">
            <div className="text-[18px] font-bold text-[var(--color-ink)]">{s.v}</div>
            <div className="mt-0.5 text-[11px] text-[var(--color-ink-4)]">{s.k}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-28 items-end gap-2">
        {bars.map((h, i) => (
          <div key={i} className="flex-1">
            <div
              className="w-full rounded-t-[6px] bg-gradient-to-t from-[var(--color-accent)] to-[#5aa9f5]"
              style={{ height: `${h}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Inbox mockup ---------------- */
export function InboxMockup() {
  const rows = [
    { L: InstagramLogo, name: "elif_designs", msg: "Bu ürün hangi renklerde mevcut?", color: "#ff6b6b" },
    { L: TikTokLogo, name: "kaan.vlog", msg: "Videodaki müziği nereden buldunuz?", color: "#4dabf7" },
    { L: YouTubeLogo, name: "Selin A.", msg: "Bu seriye bayıldım, devamını bekliyoruz!", color: "#ff922b" },
  ];
  return (
    <div className="rounded-[22px] border border-[var(--color-line-2)] bg-white p-5 shadow-[var(--shadow-lg)]">
      <div className="mb-4 flex items-center gap-2">
        <ChatCircleDots size={19} weight="fill" className="text-[var(--color-accent)]" />
        <div className="text-[15px] font-bold text-[var(--color-ink)]">Birleşik gelen kutusu</div>
        <span className="ml-auto rounded-full bg-[var(--color-red)] px-2 py-0.5 text-[11px] font-bold text-white">7 yeni</span>
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-3 rounded-[12px] border border-[var(--color-line-2)] p-2.5">
            <div className="relative">
              <div className="grid h-9 w-9 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: r.color }}>
                {r.name[0].toUpperCase()}
              </div>
              <r.L size={15} className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-[var(--color-ink)]">{r.name}</div>
              <div className="truncate text-[12px] text-[var(--color-ink-4)]">{r.msg}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-[12px] bg-[var(--color-fill)] px-3 py-2.5 text-[12px] text-[var(--color-ink-3)]">
        <span className="flex items-center gap-1"><Heart size={13} weight="fill" /> 8,9B</span>
        <span className="flex items-center gap-1"><ChatCircle size={13} weight="fill" /> 312</span>
        <span className="flex items-center gap-1"><ShareNetwork size={13} weight="fill" /> 154</span>
        <span className="ml-auto font-medium text-[var(--color-accent-ink)]">AI yanıt öner</span>
      </div>
    </div>
  );
}
