"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Check,
  Sparkle,
  Users,
  ShoppingBag,
  UsersThree,
  Megaphone,
  Confetti,
  CircleNotch,
  type Icon,
} from "@phosphor-icons/react";
import { PostlyLogo } from "@/components/brand/logo";
import { PlatformLogo, ALL_PLATFORMS, PLATFORM_META } from "@/components/brand/platform-logos";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { connectAccount } from "@/lib/actions/manage";
import { completeOnboarding } from "@/lib/actions/onboarding";

const GOAL_OPTIONS: { id: string; label: string; desc: string; icon: Icon }[] = [
  { id: "growth", label: "Takipçi büyütmek", desc: "Erişimi ve kitleyi artır", icon: Users },
  { id: "sales", label: "Satış", desc: "Gönderiden gelire dönüştür", icon: ShoppingBag },
  { id: "community", label: "Topluluk", desc: "Sadık bir kitle kur", icon: UsersThree },
  { id: "brand", label: "Marka bilinirliği", desc: "Tanınırlığı yükselt", icon: Megaphone },
];

const TOTAL_STEPS = 4;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [brandName, setBrandName] = React.useState("");
  const [connected, setConnected] = React.useState<Set<string>>(new Set());
  const [connecting, setConnecting] = React.useState<string | null>(null);
  const [goal, setGoal] = React.useState<string | null>(null);
  const [finishing, setFinishing] = React.useState(false);

  const next = () => setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  // "Bağla" → mock sağlayıcı anında bağlar; hesap GERÇEKTEN oluşturulur.
  async function toggleConnect(p: string) {
    if (connected.has(p) || connecting) return;
    setConnecting(p);
    try {
      const res = await connectAccount(p);
      if (res.ok && !res.authUrl) {
        setConnected((prev) => new Set(prev).add(p));
      }
    } finally {
      setConnecting(null);
    }
  }

  async function finish(dest: "composer" | "dashboard") {
    setFinishing(true);
    await completeOnboarding({ brandName, goal });
    router.push(dest === "composer" ? "/dashboard/composer" : "/dashboard");
  }

  const canContinue =
    (step === 1 && brandName.trim().length > 0) ||
    (step === 2 && connected.size > 0) ||
    (step === 3 && goal !== null);

  const goalLabel = GOAL_OPTIONS.find((g) => g.id === goal)?.label ?? "—";
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-xl">
        {/* step indicator */}
        <div className="mb-6 flex items-center justify-center gap-2.5">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => {
            const n = i + 1;
            const done = n < step;
            const active = n === step;
            return (
              <div key={n} className="flex items-center gap-2.5">
                <div
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full text-[12.5px] font-bold transition-colors",
                    done && "bg-[var(--color-accent)] text-white",
                    active && "bg-[var(--color-ink)] text-white",
                    !done && !active && "bg-[var(--color-fill)] text-[var(--color-ink-4)]",
                  )}
                >
                  {done ? <Check size={14} weight="bold" /> : n}
                </div>
                {n < TOTAL_STEPS && (
                  <div
                    className={cn(
                      "h-[2px] w-6 rounded-full transition-colors",
                      n < step ? "bg-[var(--color-accent)]" : "bg-[var(--color-line-2)]",
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* card */}
        <div className="overflow-hidden rounded-[22px] border border-[var(--color-line-2)] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
          {/* progress bar */}
          <div className="h-1 w-full bg-[var(--color-fill)]">
            <div
              className="h-full rounded-r-full bg-[var(--color-accent)] transition-all duration-500 [transition-timing-function:var(--ease-apple)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div key={step} className="animate-fade-up p-7 sm:p-9">
            {/* STEP 1 */}
            {step === 1 && (
              <div className="text-center">
                <div className="mb-5 flex justify-center">
                  <PostlyLogo size={36} />
                </div>
                <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
                  Hoş geldin 👋
                </h1>
                <p className="mx-auto mt-2 max-w-sm text-[15px] leading-[1.55] text-[var(--color-ink-3)]">
                  Markanı 2 dakikada kuralım. Önce sana nasıl hitap edelim?
                </p>
                <div className="mx-auto mt-7 max-w-sm text-left">
                  <label className="text-[13px] font-semibold text-[var(--color-ink-2)]">Marka adın</label>
                  <input
                    autoFocus
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="örn. Mira Studyo"
                    className="mt-1.5 w-full rounded-[12px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-4 py-3 text-[15px] text-[var(--color-ink)] outline-none transition-colors focus:border-[var(--color-accent)] focus:bg-white"
                  />
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div>
                <div className="text-center">
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
                    Hesaplarını bağla
                  </h1>
                  <p className="mt-2 text-[15px] text-[var(--color-ink-3)]">En az bir hesap bağla.</p>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {ALL_PLATFORMS.map((p) => {
                    const isOn = connected.has(p);
                    return (
                      <button
                        key={p}
                        onClick={() => toggleConnect(p)}
                        className={cn(
                          "flex flex-col items-center gap-2 rounded-[14px] border p-3.5 transition-all",
                          isOn
                            ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_7%,white)]"
                            : "border-[var(--color-line-2)] bg-white hover:border-[var(--color-line)]",
                        )}
                      >
                        <PlatformLogo platform={p} size={32} />
                        <span className="text-[13px] font-semibold text-[var(--color-ink)]">
                          {PLATFORM_META[p].name}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 text-[12px] font-semibold",
                            isOn ? "text-[#1a7431]" : "text-[var(--color-accent-ink)]",
                          )}
                        >
                          {isOn ? (
                            <>
                              <CheckCircle size={13} weight="fill" /> Bağlı
                            </>
                          ) : connecting === p ? (
                            <>
                              <CircleNotch size={13} className="animate-spin" /> Bağlanıyor
                            </>
                          ) : (
                            "Bağla"
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div>
                <div className="text-center">
                  <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
                    Hedefin ne?
                  </h1>
                  <p className="mt-2 text-[15px] text-[var(--color-ink-3)]">
                    AI yol haritasını buna göre çizecek.
                  </p>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {GOAL_OPTIONS.map((g) => {
                    const active = goal === g.id;
                    return (
                      <button
                        key={g.id}
                        onClick={() => setGoal(g.id)}
                        className={cn(
                          "flex items-start gap-3 rounded-[14px] border p-4 text-left transition-all",
                          active
                            ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_7%,white)]"
                            : "border-[var(--color-line-2)] bg-white hover:border-[var(--color-line)]",
                        )}
                      >
                        <div
                          className={cn(
                            "grid h-10 w-10 shrink-0 place-items-center rounded-[11px]",
                            active ? "bg-[var(--color-accent)]" : "bg-[var(--color-fill)]",
                          )}
                        >
                          <g.icon
                            size={19}
                            weight="fill"
                            className={active ? "text-white" : "text-[var(--color-ink-3)]"}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[14.5px] font-semibold text-[var(--color-ink)]">{g.label}</div>
                          <div className="mt-0.5 text-[12.5px] text-[var(--color-ink-4)]">{g.desc}</div>
                        </div>
                        {active && (
                          <CheckCircle size={20} weight="fill" className="shrink-0 text-[var(--color-accent)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="text-center">
                <div className="relative mx-auto mb-5 grid h-16 w-16 place-items-center rounded-[20px] bg-[color-mix(in_srgb,var(--color-green)_15%,white)]">
                  <Confetti size={32} weight="fill" className="text-[var(--color-green)]" />
                  <Sparkle size={16} weight="fill" className="absolute -right-1 -top-1 text-[var(--color-accent)]" />
                </div>
                <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">Hazırsın!</h1>
                <p className="mx-auto mt-2 max-w-sm text-[15px] leading-[1.55] text-[var(--color-ink-3)]">
                  Markan kuruldu. İlk içeriğini şimdi oluşturabilirsin.
                </p>

                <div className="mx-auto mt-6 max-w-sm space-y-2 rounded-[14px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-4 text-left">
                  <SummaryRow label="Marka adı" value={brandName.trim() || "—"} />
                  <SummaryRow label="Bağlı hesap" value={`${connected.size} hesap`} />
                  <SummaryRow label="Hedef" value={goalLabel} />
                </div>

                <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2.5">
                  <Button
                    size="md"
                    className="w-full"
                    disabled={finishing}
                    onClick={() => finish("composer")}
                  >
                    {finishing ? (
                      <CircleNotch size={16} className="animate-spin" />
                    ) : (
                      <Sparkle size={16} weight="fill" />
                    )}{" "}
                    İlk içeriği oluştur
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    className="w-full"
                    disabled={finishing}
                    onClick={() => finish("dashboard")}
                  >
                    Panele git
                  </Button>
                </div>
              </div>
            )}

            {/* nav (steps 1-3) */}
            {step < TOTAL_STEPS && (
              <div className="mt-8 flex items-center justify-between">
                {step > 1 ? (
                  <Button variant="ghost" size="md" onClick={back}>
                    <ArrowLeft size={16} /> Geri
                  </Button>
                ) : (
                  <span />
                )}
                <Button size="md" onClick={next} disabled={!canContinue}>
                  Devam <ArrowRight size={16} weight="bold" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {step < TOTAL_STEPS && (
          <p className="mt-4 text-center text-[12.5px] text-[var(--color-ink-4)]">
            Adım {step} / {TOTAL_STEPS}
          </p>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-[13.5px]">
      <span className="text-[var(--color-ink-4)]">{label}</span>
      <span className="font-semibold text-[var(--color-ink)]">{value}</span>
    </div>
  );
}
