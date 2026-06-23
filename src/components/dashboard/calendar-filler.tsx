"use client";

import * as React from "react";
import {
  Lightning,
  Sparkle,
  CheckCircle,
  X,
  Clock,
  Plus,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { cn } from "@/lib/utils";

interface Suggestion {
  day: string;
  time: string;
  title: string;
  platform: PlatformKey;
  pillar: string;
  added: boolean;
}

const SEED: Suggestion[] = [
  { day: "Çarşamba", time: "12:30", title: "Kahve hazırlama ipuçları", platform: "tiktok", pillar: "Eğitici", added: false },
  { day: "Çarşamba", time: "19:00", title: "Perde arkası: bir günümüz", platform: "instagram", pillar: "Bağ kurma", added: false },
  { day: "Cuma", time: "11:00", title: "Yeni ürün yakın çekim", platform: "instagram", pillar: "Tanıtım", added: false },
  { day: "Cuma", time: "18:00", title: "Haftanın en sevilen 3 parçası", platform: "pinterest", pillar: "Liste", added: false },
];

export function CalendarFiller() {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<Suggestion[]>([]);

  function generate() {
    setOpen(true);
    setLoading(true);
    setItems([]);
    setTimeout(() => {
      setItems(SEED);
      setLoading(false);
    }, 800);
  }

  function add(i: number) {
    setItems((arr) => arr.map((it, j) => (j === i ? { ...it, added: true } : it)));
  }

  function addAll() {
    setItems((arr) => arr.map((it) => ({ ...it, added: true })));
  }

  const remaining = items.filter((i) => !i.added).length;

  return (
    <div className="rounded-[18px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-4">
      <div className="flex items-center gap-3.5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent-ink)]">
          <Lightning size={20} weight="fill" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-[var(--color-ink)]">Boşluk dedektörü</div>
          <div className="text-[13px] text-[var(--color-ink-3)]">
            Çarşamba ve Cuma boş — dengeli bir içerik karışımı önereyim mi?
          </div>
        </div>
        {open ? (
          <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-[9px] text-[var(--color-ink-4)] hover:bg-[var(--color-fill)]">
            <X size={16} weight="bold" />
          </button>
        ) : (
          <Button variant="tinted" size="sm" onClick={generate}>
            <Sparkle size={15} weight="fill" /> AI ile doldur
          </Button>
        )}
      </div>

      {open && (
        <div className="mt-4 border-t border-[var(--color-line-2)] pt-4">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-[52px] animate-pulse rounded-[12px] bg-[var(--color-fill)]" style={{ animationDelay: `${i * 80}ms` }} />
              ))}
            </div>
          ) : (
            <>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-ink-3)]">
                  <Sparkle size={14} weight="fill" className="text-[var(--color-accent)]" /> 4 öneri · dengeli karışım
                </span>
                {remaining > 0 && (
                  <button onClick={addAll} className="text-[13px] font-semibold text-[var(--color-accent-ink)]">
                    Tümünü ekle
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {items.map((it, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-[12px] border border-[var(--color-line-2)] bg-white p-2.5">
                    <PlatformLogo platform={it.platform} size={28} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-[var(--color-ink)]">{it.title}</div>
                      <div className="flex items-center gap-2 text-[12px] text-[var(--color-ink-4)]">
                        <span className="flex items-center gap-1"><Clock size={11} /> {it.day} {it.time}</span>
                        <span className="text-[var(--color-line)]">·</span>
                        <span className="rounded-full bg-[var(--color-fill)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--color-ink-3)]">{it.pillar}</span>
                      </div>
                    </div>
                    {it.added ? (
                      <span className="flex items-center gap-1 text-[12.5px] font-semibold text-[#1a7431]">
                        <CheckCircle size={15} weight="fill" /> Eklendi
                      </span>
                    ) : (
                      <button onClick={() => add(i)} className="flex items-center gap-1 rounded-[9px] bg-[var(--color-ink)] px-2.5 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-black">
                        <Plus size={13} weight="bold" /> Ekle
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
