"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X, MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ============================================================
   POSTLY developer docs — persistent left navigation
   Stripe/Vercel-style grouped sidebar, marketing light theme.
   ============================================================ */

type NavLink = {
  href: string;
  label: string;
  /** sub-anchors revealed when the parent page is active */
  children?: { href: string; label: string }[];
};

type NavGroup = {
  title: string;
  links: NavLink[];
};

const NAV: NavGroup[] = [
  {
    title: "Başlangıç",
    links: [
      { href: "/docs", label: "Genel Bakış" },
      { href: "/docs#kimlik-dogrulama", label: "Kimlik Doğrulama" },
      { href: "/docs#hizli-baslangic", label: "Hızlı Başlangıç" },
    ],
  },
  {
    title: "API Referansı",
    links: [
      {
        href: "/docs/rest",
        label: "REST API",
        children: [
          { href: "/docs/rest#hesaplar", label: "Hesaplar" },
          { href: "/docs/rest#gonderiler", label: "Gönderiler" },
          { href: "/docs/rest#analitik", label: "Analitik" },
          { href: "/docs/rest#hatalar", label: "Hatalar" },
        ],
      },
    ],
  },
  {
    title: "Entegrasyonlar",
    links: [
      { href: "/docs/mcp", label: "MCP Sunucusu" },
      { href: "/docs#webhooks", label: "Webhooks" },
    ],
  },
];

/** A path like "/docs/rest#hesaplar" → { path: "/docs/rest", hash: "hesaplar" } */
function parse(href: string) {
  const [path, hash] = href.split("#");
  return { path, hash: hash ?? "" };
}

function NavItems({ pathname }: { pathname: string }) {
  return (
    <nav className="space-y-7">
      {NAV.map((group) => (
        <div key={group.title}>
          <div className="px-3 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink-4)]">
            {group.title}
          </div>
          <ul className="mt-2 space-y-0.5">
            {group.links.map((link) => {
              const { path } = parse(link.href);
              const onPage = pathname === path;
              const active = onPage && !link.href.includes("#");
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block rounded-[9px] px-3 py-[7px] text-[14px] leading-snug transition-colors",
                      active
                        ? "bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] font-semibold text-[var(--color-accent-ink)]"
                        : "text-[var(--color-ink-2)] hover:bg-[var(--color-fill)] hover:text-[var(--color-ink)]",
                    )}
                  >
                    {link.label}
                  </Link>
                  {link.children && onPage && (
                    <ul className="mt-0.5 space-y-0.5 border-l border-[var(--color-line-2)] pl-3 ml-3">
                      {link.children.map((c) => (
                        <li key={c.href}>
                          <Link
                            href={c.href}
                            className="block rounded-[8px] px-2.5 py-1.5 text-[13.5px] text-[var(--color-ink-3)] transition-colors hover:bg-[var(--color-fill)] hover:text-[var(--color-ink)]"
                          >
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function DocsSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  // close drawer on route change
  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Desktop: sticky rail */}
      <aside className="hidden shrink-0 lg:block lg:w-[240px]">
        <div className="sticky top-[104px] max-h-[calc(100vh-128px)] overflow-y-auto pr-2 pb-12">
          <SearchBox />
          <div className="mt-5">
            <NavItems pathname={pathname} />
          </div>
        </div>
      </aside>

      {/* Mobile: trigger bar */}
      <div className="sticky top-[88px] z-20 -mx-4 mb-2 border-b border-[var(--color-line-2)] bg-white/85 px-4 py-2.5 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-[10px] border border-[var(--color-line-2)] bg-white px-3 py-2 text-[13.5px] font-medium text-[var(--color-ink-2)]"
        >
          <List size={16} weight="bold" />
          Dokümanlar
        </button>
      </div>

      {/* Mobile: drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[280px] max-w-[85vw] overflow-y-auto border-r border-[var(--color-line-2)] bg-white p-5 shadow-[var(--shadow-lg)]">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[15px] font-bold text-[var(--color-ink)]">
                Dokümanlar
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Kapat"
                className="grid h-8 w-8 place-items-center rounded-[9px] text-[var(--color-ink-3)] hover:bg-[var(--color-fill)]"
              >
                <X size={18} weight="bold" />
              </button>
            </div>
            <SearchBox />
            <div className="mt-5">
              <NavItems pathname={pathname} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** A search-looking box (visual, matches site design language). */
function SearchBox() {
  return (
    <div className="flex items-center gap-2 rounded-[10px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-3 py-2 text-[var(--color-ink-4)]">
      <MagnifyingGlass size={15} weight="bold" />
      <span className="text-[13.5px]">Dokümanlarda ara</span>
      <kbd className="ml-auto rounded-[5px] border border-[var(--color-line-2)] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[var(--color-ink-4)]">
        /
      </kbd>
    </div>
  );
}
