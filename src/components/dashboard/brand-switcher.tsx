"use client";

import * as React from "react";
import { CaretUpDown, Check, Plus } from "@phosphor-icons/react";

interface Brand {
  id: string;
  name: string;
  accounts: number;
  color: string;
}

// Şimdilik tek gerçek marka (Mira Studyo) + örnek çoklu-marka önizlemesi.
// Gerçek çoklu-marka, brand tablosu çoğaldığında DB'den beslenecek.
const BRANDS: Brand[] = [
  { id: "mira", name: "Mira Studyo", accounts: 9, color: "linear-gradient(135deg,#1d1d1f,#3a3a3c)" },
];

export function BrandSwitcher() {
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(BRANDS[0]);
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
        className="flex w-full items-center gap-2.5 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] px-2.5 py-2 text-left shadow-[var(--ds-shadow-card)] transition-colors hover:bg-[var(--ds-bg-subtle)]"
      >
        <div
          className="grid h-7 w-7 place-items-center rounded-[7px] text-[12px] font-bold text-white"
          style={{ background: active.color }}
        >
          {active.name[0]}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[var(--ds-text-base)] font-semibold text-[var(--ds-text)]">{active.name}</div>
          <div className="truncate text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">{active.accounts} hesap bağlı</div>
        </div>
        <CaretUpDown size={15} className="text-[var(--ds-text-4)]" />
      </button>

      {open && (
        <div
          className="absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-1.5 shadow-[var(--ds-shadow-pop)]"
          style={{ animation: "fade-up 0.16s var(--ease-out-apple) both" }}
        >
          <div className="ds-eyebrow px-2.5 py-1.5">Çalışma alanı</div>
          {BRANDS.map((b) => (
            <button
              key={b.id}
              onClick={() => { setActive(b); setOpen(false); }}
              className="flex w-full items-center gap-2.5 rounded-[var(--ds-radius-sm)] px-2.5 py-2 text-left transition-colors hover:bg-[var(--ds-bg-subtle)]"
            >
              <div className="grid h-7 w-7 place-items-center rounded-[7px] text-[12px] font-bold text-white" style={{ background: b.color }}>
                {b.name[0]}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[var(--ds-text-base)] font-semibold text-[var(--ds-text)]">{b.name}</div>
                <div className="truncate text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">{b.accounts} hesap</div>
              </div>
              {b.id === active.id && <Check size={14} weight="bold" className="text-[var(--color-accent)]" />}
            </button>
          ))}
          <div className="my-1 h-px bg-[var(--ds-border)]" />
          <button className="flex w-full items-center gap-2.5 rounded-[var(--ds-radius-sm)] px-2.5 py-2 text-left text-[var(--ds-text-base)] font-medium text-[var(--ds-text-2)] transition-colors hover:bg-[var(--ds-bg-subtle)]">
            <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-[var(--ds-bg-subtle)]">
              <Plus size={14} weight="bold" className="text-[var(--ds-text-3)]" />
            </div>
            Yeni çalışma alanı
          </button>
        </div>
      )}
    </div>
  );
}
