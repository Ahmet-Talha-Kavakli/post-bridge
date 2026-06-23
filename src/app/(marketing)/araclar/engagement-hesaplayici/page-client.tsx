"use client";

import * as React from "react";
import { ChartLineUp, Heart, ChatCircle, Users, Info } from "@phosphor-icons/react";
import { ToolShell } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/tools";
import { trNumber } from "@/lib/utils";

const SECTOR_AVG = 3.0; // ~%3 sektör ortalaması

type Verdict = {
  label: string;
  color: string;
  note: string;
};

function verdictFor(rate: number): Verdict {
  if (rate >= 6)
    return {
      label: "Mükemmel",
      color: "var(--color-green)",
      note: "Kitlen son derece aktif. Bu oran sektörün çok üzerinde.",
    };
  if (rate >= 3)
    return {
      label: "İyi",
      color: "var(--color-green)",
      note: "Sektör ortalamasının üzerindesin — sağlıklı bir etkileşim.",
    };
  if (rate >= 1)
    return {
      label: "Ortalama",
      color: "var(--color-orange)",
      note: "Ortalama seviyedesin. İçerik formatını test ederek yükseltebilirsin.",
    };
  return {
    label: "Düşük",
    color: "var(--color-red)",
    note: "Etkileşim düşük. CTA ve içerik tutarlılığına odaklanmayı dene.",
  };
}

function num(v: string): number {
  const n = Number(v.replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function Field({
  icon: Icon,
  label,
  value,
  onChange,
  placeholder,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--color-ink-3)]">
        <Icon size={14} weight="fill" className="text-[var(--color-ink-4)]" />
        {label}
      </label>
      <input
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[16px] tabular-nums text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
      />
    </div>
  );
}

export default function EngagementHesaplayiciPage() {
  const [followers, setFollowers] = React.useState("");
  const [likes, setLikes] = React.useState("");
  const [comments, setComments] = React.useState("");

  const f = num(followers);
  const l = num(likes);
  const c = num(comments);

  const hasInput = followers !== "" || likes !== "" || comments !== "";
  const valid = f > 0;
  const rate = valid ? ((l + c) / f) * 100 : 0;
  const verdict = verdictFor(rate);

  // bar widths relative to a 8% ceiling for visual clarity
  const ceiling = 8;
  const youW = Math.min(100, (rate / ceiling) * 100);
  const avgW = Math.min(100, (SECTOR_AVG / ceiling) * 100);

  return (
    <ToolShell tool={getTool("engagement-hesaplayici")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              icon={Users}
              label="Takipçi sayısı"
              value={followers}
              onChange={setFollowers}
              placeholder="12500"
            />
            <Field
              icon={Heart}
              label="Ortalama beğeni"
              value={likes}
              onChange={setLikes}
              placeholder="540"
            />
            <Field
              icon={ChatCircle}
              label="Ortalama yorum"
              value={comments}
              onChange={setComments}
              placeholder="32"
            />
          </div>
          <p className="mt-3 text-[12px] text-[var(--color-ink-4)]">
            Son birkaç gönderinin ortalamasını girersen sonuç daha doğru olur.
            Sonuç anında hesaplanır.
          </p>
        </div>

        {/* results */}
        {!valid ? (
          <div className="grid place-items-center rounded-[18px] border border-dashed border-[var(--color-line)] bg-[var(--color-fill-2)] py-14 text-center">
            <ChartLineUp size={30} className="text-[var(--color-ink-4)]" />
            <div className="mt-3 max-w-xs text-[14px] text-[var(--color-ink-4)]">
              {hasInput
                ? "Geçerli bir takipçi sayısı gir — oranı anında hesaplayalım."
                : "Takipçi, beğeni ve yorum sayılarını gir — etkileşim oranını hesaplayalım."}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* big number */}
            <div className="animate-fade-up rounded-[20px] border border-[var(--color-line-2)] bg-white p-6 text-center">
              <div className="text-[13px] font-medium text-[var(--color-ink-3)]">
                Etkileşim oranı
              </div>
              <div
                className="h-display mt-1 text-[56px] leading-none tabular-nums sm:text-[64px]"
                style={{ color: verdict.color }}
              >
                %{rate.toFixed(1)}
              </div>
              <div
                className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold"
                style={{
                  color: verdict.color,
                  background: `color-mix(in srgb, ${verdict.color} 13%, white)`,
                }}
              >
                {verdict.label}
              </div>
              <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-[1.5] text-[var(--color-ink-3)]">
                {verdict.note}
              </p>
              <p className="mt-2 text-[12px] text-[var(--color-ink-4)]">
                {trNumber(l + c)} etkileşim · {trNumber(f)} takipçi
              </p>
            </div>

            {/* comparison bars */}
            <div className="animate-fade-up rounded-[18px] border border-[var(--color-line-2)] bg-white p-5" style={{ animationDelay: "70ms" }}>
              <div className="mb-3 text-[13px] font-semibold text-[var(--color-ink-2)]">
                Sektör ortalamasıyla kıyas
              </div>
              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[var(--color-ink)]">Sen</span>
                    <span className="tabular-nums" style={{ color: verdict.color }}>
                      %{rate.toFixed(1)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--color-fill)]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${youW}%`, background: verdict.color }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[var(--color-ink-3)]">
                      Sektör ortalaması
                    </span>
                    <span className="tabular-nums text-[var(--color-ink-3)]">
                      %{SECTOR_AVG.toFixed(1)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--color-fill)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-ink-4)] transition-all duration-700"
                      style={{ width: `${avgW}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* explainer */}
            <div className="animate-fade-up rounded-[18px] bg-[var(--color-fill-2)] p-5" style={{ animationDelay: "140ms" }}>
              <div className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-ink-2)]">
                <Info size={15} weight="fill" className="text-[var(--color-accent)]" />
                Nasıl yorumlanır?
              </div>
              <ul className="space-y-1.5 text-[13.5px] leading-[1.5] text-[var(--color-ink-3)]">
                <li>• %1 altı: düşük — içerik ve çağrı (CTA) gözden geçirilmeli.</li>
                <li>• %1–3: ortalama — çoğu hesabın bulunduğu aralık.</li>
                <li>• %3–6: iyi — kitlen aktif, doğru yoldasın.</li>
                <li>• %6 üzeri: mükemmel — küçük ama çok bağlı bir kitle işareti.</li>
              </ul>
              <p className="mt-2.5 text-[12px] text-[var(--color-ink-4)]">
                Formül: (beğeni + yorum) ÷ takipçi × 100. Küçük hesaplarda oran
                doğal olarak daha yüksek çıkar.
              </p>
            </div>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
