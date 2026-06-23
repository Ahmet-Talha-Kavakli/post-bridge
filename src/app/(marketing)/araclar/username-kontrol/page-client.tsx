"use client";

import * as React from "react";
import { At, ArrowSquareOut } from "@phosphor-icons/react";
import { ToolShell, ToolResult } from "@/components/tools/tool-shell";
import {
  PlatformLogo,
  PLATFORM_META,
  ALL_PLATFORMS,
  type PlatformKey,
} from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";

// Each platform's public profile URL for a given username. Opening these lets
// the user verify availability themselves — we never fabricate a verdict.
const URLS: Record<PlatformKey, (u: string) => string> = {
  instagram: (u) => `https://instagram.com/${u}`,
  tiktok: (u) => `https://tiktok.com/@${u}`,
  youtube: (u) => `https://youtube.com/@${u}`,
  x: (u) => `https://x.com/${u}`,
  linkedin: (u) => `https://linkedin.com/in/${u}`,
  facebook: (u) => `https://facebook.com/${u}`,
  pinterest: (u) => `https://pinterest.com/${u}`,
  threads: (u) => `https://threads.net/@${u}`,
  bluesky: (u) => `https://bsky.app/profile/${u}.bsky.social`,
};

export default function UsernameKontrolPage() {
  const [raw, setRaw] = React.useState("");
  const [checked, setChecked] = React.useState("");

  const clean = raw.replace(/[^a-zA-Z0-9._]/g, "").toLowerCase();

  function run() {
    setChecked(clean);
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    setRaw(e.target.value);
  }

  return (
    <ToolShell tool={getTool("username-kontrol")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Kullanıcı adı
          </label>
          <div className="mt-1.5 flex items-center gap-2 rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 focus-within:border-[var(--color-accent)]">
            <At size={18} weight="bold" className="shrink-0 text-[var(--color-ink-4)]" />
            <input
              value={raw}
              onChange={onChange}
              onKeyDown={(e) => e.key === "Enter" && run()}
              placeholder="markaadi"
              spellCheck={false}
              autoCapitalize="none"
              className="w-full bg-transparent text-[16px] text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-4)]"
            />
          </div>
          <button
            onClick={run}
            disabled={!clean}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <At size={17} weight="bold" />
            Profil bağlantılarını hazırla
          </button>
          <p className="mt-2.5 text-center text-[12px] leading-[1.5] text-[var(--color-ink-4)]">
            Postly her platformdaki profili senin için açar — müsait olup
            olmadığını orada kendin görürsün. · 9 platform
          </p>
        </div>

        {/* results */}
        <ToolResult
          loading={false}
          empty={!checked}
          emptyIcon={At}
          emptyText="Bir kullanıcı adı yaz — dokuz platformdaki profilini tek tıkla açalım, müsaitliği orada kendin kontrol et."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
              <At size={15} weight="bold" className="text-[var(--color-accent)]" />
              <span className="font-mono">@{checked}</span> · {ALL_PLATFORMS.length}{" "}
              platformda kontrol et
            </div>

            <div className="overflow-hidden rounded-[16px] border border-[var(--color-line-2)] bg-white">
              {ALL_PLATFORMS.map((platform, i) => {
                const meta = PLATFORM_META[platform];
                return (
                  <a
                    key={platform}
                    href={URLS[platform](checked)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="animate-fade-up group flex items-center gap-3 border-b border-[var(--color-line-2)] px-4 py-3 transition-colors last:border-b-0 hover:bg-[var(--color-fill-2)]"
                    style={{ animationDelay: `${i * 45}ms` }}
                  >
                    <PlatformLogo platform={platform} size={26} />
                    <span className="text-[14px] font-semibold text-[var(--color-ink)]">
                      {meta.name}
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--color-accent-ink)] transition-transform group-hover:translate-x-0.5">
                      Kontrol et
                      <ArrowSquareOut size={14} weight="bold" />
                    </span>
                  </a>
                );
              })}
            </div>
            <p className="px-1 text-[12px] leading-[1.5] text-[var(--color-ink-4)]">
              Bağlantıyı açtığında profil yükleniyorsa kullanıcı adı dolu, &ldquo;sayfa
              bulunamadı&rdquo; veya boş profil görüyorsan büyük ihtimalle müsait
              demektir. Kesin sonuç için ilgili platformda kayıt ekranından
              doğrulamanı öneririz.
            </p>
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
