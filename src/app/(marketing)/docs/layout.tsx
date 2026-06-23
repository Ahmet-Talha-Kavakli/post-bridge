import Link from "next/link";
import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { PostlyMark } from "@/components/brand/logo";
import { DocsSidebar } from "@/components/docs/docs-sidebar";

/* ============================================================
   POSTLY developer docs — shell
   Marketing top nav (from the group layout) stays above.
   Below it: a slim docs bar + a persistent left sidebar +
   centered prose content. Sits in the marketing light theme.
   ============================================================ */

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white">
      {/* slim docs top bar (under the fixed marketing nav) */}
      <div className="sticky top-0 z-30 border-b border-[var(--color-line-2)] bg-white/80 backdrop-blur-xl pt-[72px]">
        <div className="mx-auto flex h-12 max-w-[1180px] items-center justify-between px-4 sm:px-6">
          <Link href="/docs" className="flex items-center gap-2">
            <PostlyMark size={22} />
            <span className="h-display text-[15.5px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
              Geliştirici
            </span>
            <span className="rounded-full bg-[var(--color-fill)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-ink-4)]">
              v1
            </span>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--color-line-2)] bg-white px-3 py-1.5 text-[13px] font-medium text-[var(--color-ink-2)] transition-colors hover:border-[var(--color-line)] hover:text-[var(--color-ink)]"
          >
            Panele dön
            <ArrowSquareOut size={13} weight="bold" />
          </Link>
        </div>
      </div>

      {/* sidebar + content */}
      <div className="mx-auto flex max-w-[1180px] gap-8 px-4 sm:px-6 lg:gap-10">
        <DocsSidebar />
        <div className="min-w-0 flex-1 pb-4 pt-6 sm:pt-8">{children}</div>
      </div>
    </div>
  );
}
