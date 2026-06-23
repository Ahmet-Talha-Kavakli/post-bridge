"use client";

import { MagnifyingGlass, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { NotificationBell } from "./notification-bell";
import { DsButton } from "@/components/ds/button";
import { Kbd } from "@/components/ds/badge";

/** Topbar — the page chrome bar. API kept stable (title/subtitle/action) so all
 *  existing pages keep working; styling hardened to the DS precision system. */
export function Topbar({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--ds-border)] bg-[var(--ds-bg)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-[1180px] items-center gap-4 px-6">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[var(--ds-text-h)] font-semibold tracking-[-0.02em] text-[var(--ds-text)]">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">{subtitle}</p>
          )}
        </div>

        <div className="hidden items-center md:flex">
          <button
            onClick={() => (window as unknown as { __openCmd?: () => void }).__openCmd?.()}
            className="flex h-9 w-52 items-center gap-2 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] px-3 text-[var(--ds-text-4)] transition-colors hover:border-[var(--ds-border-strong)]"
          >
            <MagnifyingGlass size={15} />
            <span className="text-[var(--ds-text-base)]">Ara</span>
            <span className="ml-auto">
              <Kbd>⌘K</Kbd>
            </span>
          </button>
        </div>

        <NotificationBell />

        {action ?? (
          <Link href="/dashboard/composer">
            <DsButton size="sm">
              <Plus size={15} weight="bold" /> Yeni gönderi
            </DsButton>
          </Link>
        )}
      </div>
    </header>
  );
}
