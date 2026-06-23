"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SquaresFour,
  PencilSimpleLine,
  CalendarBlank,
  Clock,
  ChartBar,
  ChatCircleDots,
  Sparkle,
  Images,
  LinkSimple,
  UsersThree,
  Lightning,
  Gear,
  Flag,
  Pulse,
  TrendUp,
  Binoculars,
  Stack,
  Recycle,
  MagicWand,
  FishSimple,
  PenNib,
  SquaresFour as Grid,
  ImageSquare,
  Hash,
  Lightbulb,
  WaveSine,
  FilmSlate,
  ChatsCircle,
  Robot,
  Target,
  Palette,
  PlugsConnected,
  Bookmarks,
  FileText,
  type Icon,
} from "@phosphor-icons/react";
import { PostlyMark } from "@/components/brand/logo";
import { BrandSwitcher } from "./brand-switcher";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  badge?: string;
}

const MAIN: NavItem[] = [
  { href: "/dashboard", label: "Komuta Merkezi", icon: SquaresFour },
  { href: "/dashboard/composer", label: "İçerik Oluştur", icon: PencilSimpleLine },
  { href: "/dashboard/calendar", label: "Takvim", icon: CalendarBlank },
  { href: "/dashboard/queue", label: "Kuyruk", icon: Clock },
  { href: "/dashboard/inbox", label: "Gelen Kutusu", icon: ChatCircleDots, badge: "7" },
  { href: "/dashboard/analytics", label: "Analitik", icon: ChartBar },
  { href: "/dashboard/accounts", label: "Hesaplar", icon: PlugsConnected },
];

const STUDIO: NavItem[] = [
  { href: "/dashboard/studio", label: "AI Stüdyo", icon: MagicWand },
  { href: "/dashboard/copilot", label: "AI Komuta", icon: Sparkle },
  { href: "/dashboard/studio/writer", label: "Post Yazarı", icon: PenNib },
  { href: "/dashboard/studio/hook", label: "Hook Üretici", icon: FishSimple },
  { href: "/dashboard/studio/carousel", label: "Carousel", icon: Grid },
  { href: "/dashboard/studio/video", label: "Video & Reel", icon: FilmSlate },
  { href: "/dashboard/studio/thread", label: "Thread & Seri", icon: ChatsCircle },
  { href: "/dashboard/studio/image", label: "Görsel", icon: ImageSquare },
  { href: "/dashboard/studio/hashtags", label: "Hashtag", icon: Hash },
  { href: "/dashboard/studio/ideas", label: "Fikir Üretici", icon: Lightbulb },
];

const AUTO: NavItem[] = [
  { href: "/dashboard/bulk", label: "Toplu Üretim", icon: Stack },
  { href: "/dashboard/agents", label: "AI Ajanlar", icon: Robot },
  { href: "/dashboard/repurpose", label: "Atomizasyon", icon: Lightning },
  { href: "/dashboard/rules", label: "Otonom Kurallar", icon: Pulse },
  { href: "/dashboard/brand-voice", label: "Marka Sesi", icon: WaveSine },
];

const GROWTH: NavItem[] = [
  { href: "/dashboard/campaigns", label: "Kampanyalar", icon: Flag },
  { href: "/dashboard/goals", label: "Büyüme Hedefleri", icon: Target },
  { href: "/dashboard/reports", label: "Raporlar", icon: FileText },
  { href: "/dashboard/trends", label: "Trend Radarı", icon: TrendUp },
  { href: "/dashboard/competitors", label: "Rakip İzleme", icon: Binoculars },
  { href: "/dashboard/evergreen", label: "Evergreen & DNA", icon: Recycle },
];

const LIBRARY: NavItem[] = [
  { href: "/dashboard/media", label: "Medya", icon: Images },
  { href: "/dashboard/library", label: "Kütüphane", icon: Bookmarks },
  { href: "/dashboard/brand-kit", label: "Marka Kiti", icon: Palette },
  { href: "/dashboard/link-in-bio", label: "Link-in-Bio", icon: LinkSimple },
  { href: "/dashboard/team", label: "Ekip & Onay", icon: UsersThree },
];

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-[7px] px-2.5 py-[7px] text-[var(--ds-text-md)] font-medium transition-colors",
        active
          ? "bg-[var(--ds-panel)] text-[var(--ds-text)] shadow-[var(--ds-shadow-card)]"
          : "text-[var(--ds-text-3)] hover:bg-[var(--ds-panel)]/70 hover:text-[var(--ds-text)]",
      )}
    >
      {active && (
        <span className="absolute -left-3 top-1/2 h-4 w-[2.5px] -translate-y-1/2 rounded-full bg-[var(--color-accent)]" />
      )}
      <Icon
        size={17}
        weight={active ? "fill" : "regular"}
        className={cn(
          "shrink-0 transition-colors",
          active ? "text-[var(--color-accent)]" : "text-[var(--ds-text-4)] group-hover:text-[var(--ds-text-2)]",
        )}
      />
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge && (
        <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--color-red)] px-1.5 text-[10.5px] font-bold text-white tnum">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

function Section({ title, items, pathname }: { title?: string; items: NavItem[]; pathname: string }) {
  return (
    <div>
      {title && <div className="ds-eyebrow mb-1 px-2.5">{title}</div>}
      <div className="space-y-px">
        {items.map((it) => (
          <NavLink
            key={it.href}
            item={it}
            active={
              it.href === "/dashboard" || it.href === "/dashboard/studio"
                ? pathname === it.href
                : pathname === it.href || pathname.startsWith(it.href + "/")
            }
          />
        ))}
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-[244px] shrink-0 flex-col border-r border-[var(--ds-border)] bg-[var(--ds-rail)] lg:flex">
      <div className="flex h-14 items-center gap-2 px-4">
        <PostlyMark size={24} />
        <span className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--ds-text)]">
          Postly
        </span>
      </div>

      <div className="px-3 pb-1">
        <BrandSwitcher />
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3 scroll-clean">
        <Section items={MAIN} pathname={pathname} />
        <Section title="AI İçerik Üretici" items={STUDIO} pathname={pathname} />
        <Section title="Otomasyon" items={AUTO} pathname={pathname} />
        <Section title="Büyüme" items={GROWTH} pathname={pathname} />
        <Section title="Kütüphane" items={LIBRARY} pathname={pathname} />
      </nav>

      <div className="border-t border-[var(--ds-border)] p-3">
        <NavLink
          item={{ href: "/dashboard/settings", label: "Ayarlar", icon: Gear }}
          active={pathname.startsWith("/dashboard/settings")}
        />
      </div>
    </aside>
  );
}
