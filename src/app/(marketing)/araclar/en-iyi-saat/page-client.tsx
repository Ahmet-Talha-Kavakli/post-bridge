"use client";

import * as React from "react";
import { Clock, TrendUp, Sparkle } from "@phosphor-icons/react";
import { ToolShell, ToolResult } from "@/components/tools/tool-shell";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const PLATFORMS: { key: PlatformKey; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "youtube", label: "YouTube" },
  { key: "x", label: "X" },
];

const REGIONS = [
  { value: "tr", label: "Türkiye" },
  { value: "eu", label: "Avrupa" },
  { value: "us", label: "ABD" },
];

const AUDIENCES = [
  { value: "b2c", label: "B2C" },
  { value: "b2b", label: "B2B" },
];

const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const SLOTS = ["06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];

// Per-platform base activity shape per slot index (0..5) — credible curves.
// Higher = more engagement.
const PLATFORM_CURVE: Record<PlatformKey, number[]> = {
  // LinkedIn: weekday mornings strong
  linkedin: [0.35, 0.92, 0.7, 0.5, 0.4, 0.2],
  // TikTok: evenings dominate
  tiktok: [0.2, 0.4, 0.55, 0.6, 0.85, 0.98],
  // Instagram: lunch + evening peaks
  instagram: [0.25, 0.55, 0.78, 0.6, 0.8, 0.9],
  // YouTube: afternoon/evening
  youtube: [0.2, 0.45, 0.6, 0.72, 0.85, 0.88],
  // X: morning + lunch + evening commute
  x: [0.4, 0.7, 0.8, 0.55, 0.78, 0.65],
  facebook: [0.3, 0.55, 0.7, 0.55, 0.72, 0.6],
  pinterest: [0.25, 0.4, 0.5, 0.55, 0.7, 0.85],
  threads: [0.2, 0.45, 0.6, 0.55, 0.8, 0.92],
  bluesky: [0.35, 0.65, 0.7, 0.5, 0.7, 0.6],
};

// Day weighting (Mon..Sun). B2B weakens weekends, B2C strengthens them.
function dayWeights(audience: string): number[] {
  if (audience === "b2b") return [0.9, 1.0, 1.0, 0.95, 0.85, 0.45, 0.35];
  return [0.7, 0.78, 0.82, 0.86, 0.92, 1.0, 0.95];
}

// Region shifts the peak slot slightly (timezone-style nudge)
function regionShift(region: string): number {
  if (region === "us") return -0.06;
  if (region === "eu") return 0.04;
  return 0; // tr baseline
}

type Cell = { day: number; slot: number; value: number };

function buildGrid(platform: PlatformKey, region: string, audience: string): Cell[] {
  const curve = PLATFORM_CURVE[platform];
  const dw = dayWeights(audience);
  const shift = regionShift(region);
  const cells: Cell[] = [];
  for (let d = 0; d < DAYS.length; d++) {
    for (let s = 0; s < SLOTS.length; s++) {
      // small deterministic wobble so it doesn't look like a pure gradient
      const wobble = Math.sin((d + 1) * (s + 2) * 1.3) * 0.06;
      let v = curve[s] * dw[d] + shift + wobble;
      v = Math.max(0.05, Math.min(1, v));
      cells.push({ day: d, slot: s, value: v });
    }
  }
  return cells;
}

function intensityStyle(v: number): React.CSSProperties {
  // single blue accent, opacity by intensity
  const alpha = 0.08 + v * 0.82;
  return { background: `color-mix(in srgb, var(--color-accent) ${Math.round(alpha * 100)}%, white)` };
}

function levelLabel(v: number) {
  if (v >= 0.82) return "Çok yüksek";
  if (v >= 0.62) return "Yüksek";
  if (v >= 0.4) return "Orta";
  return "Düşük";
}

export default function EnIyiSaatPage() {
  const [platform, setPlatform] = React.useState<PlatformKey>("instagram");
  const [region, setRegion] = React.useState("tr");
  const [audience, setAudience] = React.useState("b2c");
  const [grid, setGrid] = React.useState<Cell[] | null>(null);
  const [loading, setLoading] = React.useState(false);

  function show() {
    setLoading(true);
    setGrid(null);
    setTimeout(() => {
      setGrid(buildGrid(platform, region, audience));
      setLoading(false);
    }, 600);
  }

  const top3 = React.useMemo(() => {
    if (!grid) return [];
    return [...grid].sort((a, b) => b.value - a.value).slice(0, 3);
  }, [grid]);

  return (
    <ToolShell tool={getTool("en-iyi-saat")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">Platform</div>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => {
              const active = p.key === platform;
              return (
                <button
                  key={p.key}
                  onClick={() => setPlatform(p.key)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-[11px] border px-3 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-ink)]"
                      : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-3)] hover:border-[var(--color-line)]",
                  )}
                >
                  <PlatformLogo platform={p.key} size={18} />
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">Bölge</div>
              <div className="flex flex-wrap gap-2">
                {REGIONS.map((r) => (
                  <Chip key={r.value} active={region === r.value} onClick={() => setRegion(r.value)}>
                    {r.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">Hedef kitle</div>
              <div className="flex flex-wrap gap-2">
                {AUDIENCES.map((a) => (
                  <Chip key={a.value} active={audience === a.value} onClick={() => setAudience(a.value)}>
                    {a.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={show}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Hesaplanıyor…" : grid ? "Yeniden hesapla" : "En iyi saatleri göster"}
          </button>
        </div>

        <ToolResult
          loading={loading}
          empty={!grid}
          emptyIcon={Clock}
          emptyText="Platform, bölge ve hedef kitleyi seç — haftalık etkileşim ısı haritasını göster."
        >
          {grid && (
            <div className="space-y-4">
              {/* top 3 */}
              <div>
                <div className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
                  <TrendUp size={15} weight="bold" className="text-[var(--color-accent)]" />
                  En iyi 3 zaman dilimi
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {top3.map((c, i) => (
                    <div
                      key={`${c.day}-${c.slot}`}
                      className="animate-fade-up rounded-[14px] border border-[var(--color-line-2)] bg-white p-3.5"
                      style={{ animationDelay: `${i * 70}ms` }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--color-ink)] text-[12px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span className="text-[15px] font-bold text-[var(--color-ink)]">
                          {DAYS[c.day]} {SLOTS[c.slot]}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ background: "var(--color-accent)" }} />
                        <span className="text-[12.5px] font-medium text-[var(--color-ink-3)]">
                          {levelLabel(c.value)} etkileşim
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* heatmap */}
              <div className="animate-fade-up rounded-[18px] border border-[var(--color-line-2)] bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[var(--color-ink-2)]">Haftalık ısı haritası</span>
                  <span className="inline-flex items-center gap-2 text-[11px] text-[var(--color-ink-4)]">
                    Az
                    <span className="flex gap-1">
                      {[0.2, 0.45, 0.7, 0.95].map((v) => (
                        <span key={v} className="h-3 w-3 rounded-[3px]" style={intensityStyle(v)} />
                      ))}
                    </span>
                    Çok
                  </span>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-separate border-spacing-[3px]">
                    <thead>
                      <tr>
                        <th />
                        {SLOTS.map((s) => (
                          <th key={s} className="pb-1 text-[10.5px] font-medium tabular-nums text-[var(--color-ink-4)]">
                            {s}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {DAYS.map((d, di) => (
                        <tr key={d}>
                          <td className="pr-2 text-right text-[11px] font-medium text-[var(--color-ink-4)]">{d}</td>
                          {SLOTS.map((_, si) => {
                            const cell = grid[di * SLOTS.length + si];
                            const isTop = top3.some((t) => t.day === di && t.slot === si);
                            return (
                              <td key={si}>
                                <div
                                  title={`${d} ${SLOTS[si]} · ${levelLabel(cell.value)}`}
                                  className={cn(
                                    "h-8 rounded-[5px] transition-transform hover:scale-110",
                                    isTop && "ring-2 ring-[var(--color-ink)] ring-offset-1",
                                  )}
                                  style={intensityStyle(cell.value)}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="text-center text-[12px] text-[var(--color-ink-4)]">
                Veriler genel platform eğilimlerine dayanır. Kendi hesap analitiğin önceliklidir.
              </p>
            </div>
          )}
        </ToolResult>
      </div>
    </ToolShell>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-[11px] border px-3.5 py-2 text-[13px] font-medium transition-colors",
        active
          ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-ink)]"
          : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-3)] hover:border-[var(--color-line)]",
      )}
    >
      {children}
    </button>
  );
}
