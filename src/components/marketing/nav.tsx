"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { List, X, CaretDown } from "@phosphor-icons/react";
import { PostlyLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { LiquidGlass } from "./liquid-glass";
import { cn } from "@/lib/utils";
import {
  CalendarBlank,
  MagicWand,
  ChartBar,
  ChatCircleDots,
  LinkSimple,
  Sparkle,
  Lightning,
} from "@phosphor-icons/react";

const FEATURE_MENU = [
  { href: "/ozellikler#takvim", label: "İçerik Takvimi", desc: "Planla, sürükle, yayınla", icon: CalendarBlank },
  { href: "/ozellikler#studyo", label: "AI Stüdyo", desc: "Görsel ve metin üret", icon: MagicWand },
  { href: "/ozellikler#analitik", label: "Analitik", desc: "Net rakamlar, gürültüsüz", icon: ChartBar },
  { href: "/ozellikler#inbox", label: "Gelen Kutusu", desc: "Tüm mesajlar tek yerde", icon: ChatCircleDots },
  { href: "/ozellikler#atomizasyon", label: "Atomizasyon", desc: "1 içerik, 9 platform", icon: Lightning },
  { href: "/ozellikler#link-in-bio", label: "Link-in-Bio", desc: "Tıklanır profil sayfası", icon: LinkSimple },
];

const LINKS = [
  { href: "/ozellikler", label: "Özellikler", menu: FEATURE_MENU },
  { href: "/araclar", label: "Ücretsiz Araçlar" },
  { href: "/entegrasyonlar", label: "Entegrasyonlar" },
  { href: "/fiyatlandirma", label: "Fiyatlandırma" },
  { href: "/docs", label: "Geliştirici" },
  { href: "/blog", label: "Blog" },
];

export function MarketingNav() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 [transition-timing-function:var(--ease-apple)]",
        scrolled ? "py-2.5" : "py-4",
      )}
    >
      <div className="mx-auto max-w-6xl px-4">
        <div
          className={cn(
            "relative flex h-14 items-center justify-between overflow-hidden rounded-[18px] px-4 transition-all duration-300",
            scrolled || menuOpen
              ? "border border-white/40 shadow-[var(--shadow-sm)]"
              : "border border-transparent",
          )}
        >
          {/* liquid-glass underlay when scrolled */}
          {(scrolled || menuOpen) && (
            <LiquidGlass className="absolute inset-0 -z-10" radius={18}>
              <span className="sr-only" />
            </LiquidGlass>
          )}
          <Link href="/" className="shrink-0">
            <PostlyLogo />
          </Link>

          <nav className="hidden items-center gap-0.5 md:flex">
            {LINKS.map((l) =>
              l.menu ? (
                <div
                  key={l.href}
                  className="relative"
                  onMouseEnter={() => setMenuOpen(true)}
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <Link
                    href={l.href}
                    className={cn(
                      "flex items-center gap-1 rounded-[10px] px-3.5 py-2 text-[14px] font-medium transition-colors",
                      pathname.startsWith(l.href)
                        ? "text-[var(--color-ink)]"
                        : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]",
                    )}
                  >
                    {l.label}
                    <CaretDown size={12} weight="bold" className={cn("transition-transform", menuOpen && "rotate-180")} />
                  </Link>
                  {/* mega menu */}
                  <div
                    className={cn(
                      "absolute left-1/2 top-full w-[720px] -translate-x-1/2 pt-3 transition-all duration-200 [transition-timing-function:var(--ease-apple)]",
                      menuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
                    )}
                  >
                    <div className="flex gap-2 rounded-[20px] border border-[var(--color-line-2)] bg-white/95 p-2 shadow-[var(--shadow-lg)] backdrop-blur-xl">
                      <div className="grid flex-1 grid-cols-2 gap-1">
                        {l.menu.map((m) => (
                          <Link
                            key={m.href}
                            href={m.href}
                            className="group/i flex items-start gap-3 rounded-[12px] p-3 transition-colors hover:bg-[var(--color-fill)]"
                          >
                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[var(--color-fill)] transition-colors group-hover/i:bg-white">
                              <m.icon size={18} weight="fill" className="text-[var(--color-accent)]" />
                            </div>
                            <div>
                              <div className="text-[14px] font-semibold text-[var(--color-ink)]">{m.label}</div>
                              <div className="text-[12.5px] text-[var(--color-ink-4)]">{m.desc}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                      {/* featured visual preview */}
                      <Link
                        href="/ozellikler"
                        className="group/p relative w-[230px] shrink-0 overflow-hidden rounded-[14px] bg-[var(--color-ink)]"
                      >
                        <Image
                          src="/gen/scene-orbit.png"
                          alt=""
                          fill
                          className="object-cover opacity-90 transition-transform duration-500 group-hover/p:scale-105"
                          sizes="230px"
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(20,20,22,0.85))]" />
                        <div className="absolute inset-x-0 bottom-0 p-4">
                          <div className="text-[13.5px] font-bold text-white">Tek panel, dokuz platform</div>
                          <div className="mt-0.5 text-[12px] text-white/60">Tüm özellikleri keşfet →</div>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "rounded-[10px] px-3.5 py-2 text-[14px] font-medium transition-colors",
                    pathname === l.href || pathname.startsWith(l.href + "/")
                      ? "text-[var(--color-ink)]"
                      : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]",
                  )}
                >
                  {l.label}
                </Link>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">Giriş yap</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="dark" size="sm">Ücretsiz başla</Button>
            </Link>
          </div>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-[10px] text-[var(--color-ink)] md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menü"
          >
            {open ? <X size={22} /> : <List size={22} />}
          </button>
        </div>

        {open && (
          <div className="mt-2 overflow-hidden rounded-[18px] material-regular border border-[var(--color-line-2)] p-2 shadow-[var(--shadow-md)] md:hidden">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block rounded-[10px] px-4 py-3 text-[15px] font-medium text-[var(--color-ink)] hover:bg-[var(--color-fill)]"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-1 flex flex-col gap-2 p-2">
              <Link href="/dashboard">
                <Button variant="dark" className="w-full">Ücretsiz başla</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
