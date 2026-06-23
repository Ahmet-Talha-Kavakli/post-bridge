"use client";

import * as React from "react";
import {
  Bell,
  TrendUp,
  TrendDown,
  Fire,
  Trophy,
  Binoculars,
  ArrowRight,
  type Icon,
} from "@phosphor-icons/react";
import { ALERTS, type SmartAlert } from "@/lib/mock";
import { cn } from "@/lib/utils";

const KIND: Record<SmartAlert["kind"], { icon: Icon; color: string; bg: string }> = {
  viral: { icon: Fire, color: "#ff3b30", bg: "color-mix(in srgb, #ff3b30 12%, white)" },
  drop: { icon: TrendDown, color: "#ff9500", bg: "color-mix(in srgb, #ff9500 14%, white)" },
  trend: { icon: TrendUp, color: "#0071e3", bg: "color-mix(in srgb, #0071e3 12%, white)" },
  milestone: { icon: Trophy, color: "#34c759", bg: "color-mix(in srgb, #34c759 14%, white)" },
  competitor: { icon: Binoculars, color: "#af52de", bg: "color-mix(in srgb, #af52de 12%, white)" },
};

export function NotificationBell() {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-9 w-9 place-items-center rounded-[10px] text-[var(--color-ink-2)] transition-colors hover:bg-[var(--color-fill)]"
      >
        <Bell size={19} weight={open ? "fill" : "regular"} />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--color-red)] ring-2 ring-white" />
      </button>

      {open && (
        <div
          className="absolute right-0 top-[44px] z-50 w-[380px] overflow-hidden rounded-[16px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-lg)]"
          style={{ animation: "fade-up 0.18s var(--ease-out-apple) both" }}
        >
          <div className="flex items-center justify-between border-b border-[var(--color-line-2)] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold text-[var(--color-ink)]">Akıllı Bildirimler</span>
              <span className="rounded-full bg-[var(--color-red)] px-1.5 py-0.5 text-[10px] font-bold text-white">{ALERTS.length}</span>
            </div>
            <button className="text-[12.5px] font-medium text-[var(--color-accent-ink)]">Tümünü okundu işaretle</button>
          </div>

          <div className="max-h-[440px] overflow-y-auto scroll-clean">
            {ALERTS.map((a) => {
              const k = KIND[a.kind];
              return (
                <div key={a.id} className="group flex gap-3 border-b border-[var(--color-line-2)] px-4 py-3 transition-colors last:border-0 hover:bg-[var(--color-fill-2)]">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px]" style={{ background: k.bg }}>
                    <k.icon size={18} weight="fill" style={{ color: k.color }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-[var(--color-ink)]">{a.title}</span>
                      <span className="shrink-0 text-[11px] text-[var(--color-ink-4)]">{a.time}</span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-[1.5] text-[var(--color-ink-3)]">{a.detail}</p>
                    <button className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--color-accent-ink)]">
                      {a.action}
                      <ArrowRight size={12} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[var(--color-line-2)] p-2">
            <button className="w-full rounded-[10px] py-2 text-[13px] font-semibold text-[var(--color-ink-2)] transition-colors hover:bg-[var(--color-fill)]">
              Bildirim ayarları
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
