"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  MagnifyingGlass,
  SquaresFour,
  PencilSimpleLine,
  CalendarBlank,
  Clock,
  ChatCircleDots,
  ChartBar,
  Sparkle,
  Lightning,
  Pulse,
  TrendUp,
  Flag,
  Binoculars,
  Images,
  LinkSimple,
  UsersThree,
  Gear,
  ArrowRight,
  PlugsConnected,
  Bookmarks,
  Code,
  FileText,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface Cmd {
  label: string;
  href: string;
  icon: Icon;
  group: string;
  keywords?: string;
}

const COMMANDS: Cmd[] = [
  { label: "Komuta Merkezi", href: "/dashboard", icon: SquaresFour, group: "Git" },
  { label: "İçerik Oluştur", href: "/dashboard/composer", icon: PencilSimpleLine, group: "Git", keywords: "composer yeni gönderi" },
  { label: "Takvim", href: "/dashboard/calendar", icon: CalendarBlank, group: "Git" },
  { label: "Kuyruk", href: "/dashboard/queue", icon: Clock, group: "Git", keywords: "yayın saati zaman slot sıraya ekle kategori" },
  { label: "Gelen Kutusu", href: "/dashboard/inbox", icon: ChatCircleDots, group: "Git", keywords: "mesaj yorum" },
  { label: "Analitik", href: "/dashboard/analytics", icon: ChartBar, group: "Git", keywords: "rapor istatistik" },
  { label: "Hesaplar", href: "/dashboard/accounts", icon: PlugsConnected, group: "Git", keywords: "bağlı sosyal hesap" },
  { label: "AI Komuta", href: "/dashboard/copilot", icon: Sparkle, group: "AI" },
  { label: "Atomizasyon", href: "/dashboard/repurpose", icon: Lightning, group: "AI", keywords: "repurpose klip" },
  { label: "Otonom Kurallar", href: "/dashboard/rules", icon: Pulse, group: "AI", keywords: "otomasyon kural" },
  { label: "Trend Radarı", href: "/dashboard/trends", icon: TrendUp, group: "AI", keywords: "trend ses format" },
  { label: "Kampanyalar", href: "/dashboard/campaigns", icon: Flag, group: "Büyüme", keywords: "lansman" },
  { label: "Raporlar", href: "/dashboard/reports", icon: FileText, group: "Büyüme", keywords: "rapor csv pdf dışa aktar export indir ajans" },
  { label: "Rakip İzleme", href: "/dashboard/competitors", icon: Binoculars, group: "Büyüme", keywords: "rakip kıyas" },
  { label: "Medya", href: "/dashboard/media", icon: Images, group: "Kütüphane", keywords: "görsel video" },
  { label: "Kütüphane", href: "/dashboard/library", icon: Bookmarks, group: "Kütüphane", keywords: "hazır yanıt hashtag snippet şablon" },
  { label: "Link-in-Bio", href: "/dashboard/link-in-bio", icon: LinkSimple, group: "Kütüphane" },
  { label: "Ekip & Onay", href: "/dashboard/team", icon: UsersThree, group: "Kütüphane", keywords: "onay rol" },
  { label: "Dokümanlar", href: "/docs", icon: Code, group: "Kütüphane", keywords: "docs api geliştirici belge" },
  { label: "Ayarlar", href: "/dashboard/settings", icon: Gear, group: "Kütüphane", keywords: "hesap api" },
];

const ACTIONS: Cmd[] = [
  { label: "Yeni gönderi oluştur", href: "/dashboard/composer", icon: PencilSimpleLine, group: "Aksiyon" },
  { label: "Yeni kampanya başlat", href: "/dashboard/campaigns", icon: Flag, group: "Aksiyon" },
  { label: "Rapor oluştur", href: "/dashboard/reports", icon: FileText, group: "Aksiyon" },
  { label: "AI'a sor", href: "/dashboard/copilot", icon: Sparkle, group: "Aksiyon" },
];

export function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // expose a global opener for the topbar search button
  React.useEffect(() => {
    (window as unknown as { __openCmd?: () => void }).__openCmd = () => setOpen(true);
  }, []);

  React.useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const all = [...ACTIONS, ...COMMANDS];
  const filtered = q
    ? all.filter((c) =>
        (c.label + " " + (c.keywords ?? "")).toLowerCase().includes(q.toLowerCase()),
      )
    : all;

  const groups = filtered.reduce<Record<string, Cmd[]>>((acc, c) => {
    (acc[c.group] ??= []).push(c);
    return acc;
  }, {});

  const flat = Object.values(groups).flat();

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (flat[active]) go(flat[active].href);
    }
  }

  if (!open) return null;

  let idx = -1;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]"
      onClick={() => setOpen(false)}
    >
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] animate-fade-in" />
      <div
        className="relative w-full max-w-[600px] overflow-hidden rounded-[16px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xl)]"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: "fade-up 0.2s var(--ease-out-apple) both" }}
      >
        <div className="flex items-center gap-3 border-b border-[var(--color-line-2)] px-4">
          <MagnifyingGlass size={18} className="text-[var(--color-ink-4)]" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={onInputKey}
            placeholder="Sayfa ara ya da komut yaz…"
            className="h-12 flex-1 bg-transparent text-[15px] text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-4)]"
          />
          <kbd className="rounded-[5px] bg-[var(--color-fill)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-ink-4)]">ESC</kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2 scroll-clean">
          {flat.length === 0 && (
            <div className="px-3 py-8 text-center text-[14px] text-[var(--color-ink-4)]">Sonuç yok</div>
          )}
          {Object.entries(groups).map(([group, items]) => (
            <div key={group} className="mb-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink-4)]">
                {group}
              </div>
              {items.map((c) => {
                idx++;
                const isActive = idx === active;
                const myIdx = idx;
                return (
                  <button
                    key={c.label}
                    onMouseEnter={() => setActive(myIdx)}
                    onClick={() => go(c.href)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors",
                      isActive ? "bg-[var(--color-fill)]" : "",
                    )}
                  >
                    <div className="grid h-7 w-7 place-items-center rounded-[8px] bg-white ring-1 ring-[var(--color-line-2)]">
                      <c.icon size={16} weight="fill" className="text-[var(--color-accent)]" />
                    </div>
                    <span className="flex-1 text-[14px] font-medium text-[var(--color-ink)]">{c.label}</span>
                    {isActive && <ArrowRight size={15} className="text-[var(--color-ink-4)]" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
