"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Target,
  Sparkle,
  TrendUp,
  Users,
  ChartLineUp,
  Heart,
  Plus,
  Calendar,
  CheckCircle,
  WarningCircle,
  Trash,
  X,
  type Icon,
} from "@phosphor-icons/react";
import { AreaChartMini } from "@/components/dashboard/area-chart";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  SectionLabel,
  StatRow,
  StatTile,
  EmptyState,
  Badge,
  DsButton,
  IconButton,
  Input,
  FieldLabel,
  useToast,
} from "@/components/ds";
import { createGoal, deleteGoal } from "@/lib/actions/manage";
import { trNumber } from "@/lib/utils";

interface GoalView {
  id: string;
  metric: string;
  label: string;
  target: number;
  current: number;
  deadline: string; // ISO
}

// Tahmin: ilerleme yüzdesi >= 60 ise "yolunda" (basit sezgisel).
function computePct(current: number, target: number) {
  if (target === 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

function fmtDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

type Prefill = {
  metric: string;
  label: string;
  target: string;
  current: string;
  deadline: string;
};

const EMPTY_FORM: Prefill = { metric: "", label: "", target: "", current: "", deadline: "" };

const TEMPLATES: { icon: Icon; title: string; desc: string; prefill: Prefill }[] = [
  {
    icon: Users,
    title: "Takipçi 2 katı",
    desc: "Mevcut takipçiyi 12 ayda ikiye katla",
    prefill: { metric: "Takipçi", label: "Takipçiyi 12 ayda ikiye katla", target: "20000", current: "10000", deadline: "" },
  },
  {
    icon: ChartLineUp,
    title: "Aylık erişim hedefi",
    desc: "Belirli bir aylık erişim sayısına ulaş",
    prefill: { metric: "Aylık erişim", label: "Aylık erişim hedefi", target: "100000", current: "0", deadline: "" },
  },
  {
    icon: Heart,
    title: "Etkileşim oranı %5+",
    desc: "Ortalama etkileşim oranını %5 üzerine çıkar",
    prefill: { metric: "Etkileşim oranı", label: "Etkileşim oranını %5'e çıkar", target: "5", current: "0", deadline: "" },
  },
];

export function GoalsView({ goals }: { goals: GoalView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = React.useTransition();
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [form, setForm] = React.useState<Prefill>(EMPTY_FORM);

  function openModal(prefill?: Prefill) {
    setForm(prefill ?? EMPTY_FORM);
    setModalOpen(true);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await createGoal({
        metric: form.metric,
        label: form.label,
        target: Number(form.target),
        current: Number(form.current),
        deadline: new Date(form.deadline).toISOString(),
      });
      router.refresh();
      setModalOpen(false);
      setForm(EMPTY_FORM);
      toast("Hedef oluşturuldu");
    });
  }

  function onDelete(id: string) {
    startTransition(async () => {
      await deleteGoal(id);
      router.refresh();
      toast("Hedef silindi");
    });
  }

  const withPct = goals.map((g) => ({ g, pct: computePct(g.current, g.target) }));
  const onTrackCount = withPct.filter((x) => x.pct >= 60).length;
  const behindCount = goals.length - onTrackCount;

  return (
    <>
      <PageHeader
        title="Büyüme Hedefleri"
        description="Hedeflerini takip et, ilerlemeni kart üzerinde gör."
        actions={
          <DsButton variant="primary" size="sm" onClick={() => openModal()}>
            <Plus size={16} weight="bold" /> Yeni hedef
          </DsButton>
        }
      />
      <PageBody className="space-y-6">
        {/* summary */}
        <StatRow>
          <StatTile label="Aktif hedef" value={<span className="tnum">{goals.length}</span>} icon={Target} />
          <StatTile label="Yolunda" value={<span className="tnum">{onTrackCount}</span>} icon={CheckCircle} />
          <StatTile label="Geride" value={<span className="tnum">{behindCount}</span>} icon={WarningCircle} />
        </StatRow>

        {/* goals */}
        {goals.length === 0 ? (
          <Card>
            <EmptyState
              icon={Target}
              title="Henüz hedef yok"
              description="İlk büyüme hedefini oluştur ya da bir şablon seç."
              action={
                <DsButton variant="primary" size="sm" onClick={() => openModal()}>
                  <Plus size={16} weight="bold" /> Yeni hedef
                </DsButton>
              }
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {withPct.map(({ g, pct }) => (
              <GoalCard
                key={g.id}
                goal={g}
                pct={pct}
                expanded={expanded === g.id}
                onToggle={() => setExpanded((cur) => (cur === g.id ? null : g.id))}
                onDelete={() => onDelete(g.id)}
                disabled={pending}
              />
            ))}
          </div>
        )}

        {/* templates */}
        <div>
          <SectionLabel>Hedef şablonları</SectionLabel>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {TEMPLATES.map((t) => (
              <button
                key={t.title}
                onClick={() => openModal(t.prefill)}
                className="flex flex-col items-start gap-3 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-4 text-left transition-colors hover:border-[var(--ds-border-strong)]"
              >
                <div className="grid h-10 w-10 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-panel-2)]">
                  <t.icon size={19} weight="fill" className="text-[var(--color-accent)]" />
                </div>
                <div>
                  <div className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{t.title}</div>
                  <div className="mt-0.5 text-[var(--ds-text-base)] leading-[1.45] text-[var(--ds-text-3)]">{t.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </PageBody>

      {/* new goal modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" onClick={() => setModalOpen(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={onSubmit}
            className="w-full max-w-md space-y-3.5 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">Yeni hedef</h3>
              <IconButton type="button" aria-label="Kapat" onClick={() => setModalOpen(false)}>
                <X size={16} weight="bold" />
              </IconButton>
            </div>

            <div>
              <FieldLabel>Metrik</FieldLabel>
              <Input
                required
                value={form.metric}
                onChange={(e) => setForm((f) => ({ ...f, metric: e.target.value }))}
                placeholder="Takipçi"
              />
            </div>
            <div>
              <FieldLabel>Açıklama (isteğe bağlı)</FieldLabel>
              <Input
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                placeholder="Takipçiyi 12 ayda ikiye katla"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Mevcut</FieldLabel>
                <Input
                  required
                  type="number"
                  value={form.current}
                  onChange={(e) => setForm((f) => ({ ...f, current: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div>
                <FieldLabel>Hedef</FieldLabel>
                <Input
                  required
                  type="number"
                  value={form.target}
                  onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))}
                  placeholder="20000"
                />
              </div>
            </div>
            <div>
              <FieldLabel>Son tarih</FieldLabel>
              <Input
                required
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
              />
            </div>

            <div className="flex gap-2 pt-1">
              <DsButton type="submit" variant="primary" size="sm" disabled={pending}>
                <Plus size={16} weight="bold" /> Oluştur
              </DsButton>
              <DsButton type="button" variant="ghost" size="sm" disabled={pending} onClick={() => setModalOpen(false)}>
                Vazgeç
              </DsButton>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

function GoalCard({
  goal,
  pct,
  expanded,
  onToggle,
  onDelete,
  disabled,
}: {
  goal: GoalView;
  pct: number;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
  disabled: boolean;
}) {
  const onTrack = pct >= 60;

  // Doğrusal tahmin serisi: mevcut → hedef, 6 nokta.
  const step = (goal.target - goal.current) / 5;
  const projection = Array.from({ length: 6 }, (_, i) => ({
    day: `Ay ${i + 1}`,
    value: Math.round(goal.current + step * i),
  }));

  return (
    <Card>
      <div className="flex items-start gap-4">
        <button
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-start gap-4 text-left"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-panel-2)]">
            <Target size={19} weight="fill" className="text-[var(--color-accent)]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">{goal.metric}</span>
              {onTrack ? (
                <Badge tone="green" dot>
                  Yolunda
                </Badge>
              ) : (
                <Badge tone="orange" dot>
                  Geride
                </Badge>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
              <Calendar size={13} /> Son tarih: {fmtDate(goal.deadline)}
            </div>
          </div>
        </button>
        <div className="shrink-0 text-right">
          <div className="text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-3)]">
            Hedefin %<span className="tnum">{pct}</span>&apos;i
          </div>
          <div className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ds-text)]">
            <span className="tnum">{trNumber(goal.current)}</span>
            <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text-3)]">
              {" "}
              / <span className="tnum">{trNumber(goal.target)}</span>
            </span>
          </div>
        </div>
        <IconButton
          aria-label="Hedefi sil"
          title="Hedefi sil"
          onClick={onDelete}
          disabled={disabled}
          className="hover:text-[var(--color-red)]"
        >
          <Trash size={16} />
        </IconButton>
      </div>

      {/* progress bar */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ds-panel-2)]">
        <div
          className="h-full rounded-full bg-[var(--color-accent)] transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* AI suggestion for off-track */}
      {!onTrack && (
        <div className="mt-3.5 flex items-start gap-2.5 rounded-[var(--ds-radius)] bg-[color-mix(in_srgb,var(--color-orange)_10%,var(--ds-panel))] px-3.5 py-3">
          <Sparkle size={16} weight="fill" className="mt-0.5 shrink-0 text-[#b25e00]" />
          <p className="text-[var(--ds-text-md)] leading-[1.5] text-[#8a4a00]">
            <span className="font-semibold">Hedefe ulaşmak için:</span> haftada +2 Shorts, Salı/Perşembe 19:00.
          </p>
        </div>
      )}

      {/* projection (expanded goal) */}
      {expanded && (
        <div className="mt-4 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] p-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
              <TrendUp size={15} weight="bold" className="text-[var(--color-accent)]" /> Tahmini gidişat
            </span>
            <Badge tone="neutral">Örnek</Badge>
          </div>
          <AreaChartMini data={projection} height={150} />
          <p className="mt-1 text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
            Mevcut değerden hedefe doğrusal tahmin (örnek).
          </p>
        </div>
      )}
    </Card>
  );
}
