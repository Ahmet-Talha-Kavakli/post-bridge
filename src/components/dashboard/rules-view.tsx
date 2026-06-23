"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  ArrowRight,
  Lightning,
  Clock,
  Repeat,
  ChatCircleDots,
  CalendarBlank,
  Confetti,
  Trash,
} from "@phosphor-icons/react";
import { Switch } from "@/components/ui/switch";
import { createRule, toggleRule, deleteRule } from "@/lib/actions/manage";
import { trNumber } from "@/lib/utils";
import {
  PageHeader,
  PageBody,
  Card,
  StatRow,
  StatTile,
  Badge,
  DsButton,
  EmptyState,
  Input,
  Select,
  FieldLabel,
  SectionLabel,
  useToast,
} from "@/components/ds";

type RuleNode = { type: string; params: Record<string, unknown> };

type Rule = {
  id: string;
  name: string;
  trigger: RuleNode;
  action: RuleNode;
  enabled: boolean;
  runs: number;
  lastRunAt: string | null;
};

const TRIGGER_OPTIONS = [
  { type: "reach_above", label: "Bir gönderinin erişimi yüksek olursa" },
  { type: "reach_below", label: "Erişim düşük kalırsa" },
  { type: "sentiment_negative", label: "Bir yorumun duygusu olumsuzsa" },
  { type: "calendar_gap", label: "Takvimde boşluk oluşursa" },
] as const;

const ACTION_OPTIONS = [
  { type: "cross_post", label: "Diğer platformlara çapraz paylaş" },
  { type: "hide_and_report", label: "Yorumu gizle ve ekibe bildir" },
  { type: "notify_team", label: "Ekibe bildirim gönder" },
  { type: "queue_evergreen", label: "Evergreen kuyruğuna ekle" },
] as const;

function triggerText({ type, params }: RuleNode): string {
  switch (type) {
    case "reach_above":
      return `Bir gönderinin erişimi ${(params.value as string) ?? "10K"} üzerine çıkarsa`;
    case "reach_below":
      return `Erişim ${(params.value as string) ?? "500"} altında kalırsa`;
    case "sentiment_negative":
      return "Bir yorumun duygusu olumsuzsa";
    case "calendar_gap":
      return "Takvimde boşluk oluşursa";
    default:
      return type;
  }
}

function actionText({ type }: RuleNode): string {
  switch (type) {
    case "cross_post":
      return "Diğer platformlara çapraz paylaş";
    case "hide_and_report":
      return "Yorumu gizle ve ekibe bildir";
    case "notify_team":
      return "Ekibe bildirim gönder";
    case "queue_evergreen":
      return "Evergreen kuyruğuna ekle";
    default:
      return type;
  }
}

const TEMPLATES: {
  icon: React.ElementType;
  title: string;
  desc: string;
  trigger: string;
  action: string;
}[] = [
  {
    icon: Repeat,
    title: "En iyi içeriği evergreen yap",
    desc: "Yüksek performanslı gönderileri otomatik olarak yeniden paylaşım kuyruğuna ekle.",
    trigger: "reach_above",
    action: "queue_evergreen",
  },
  {
    icon: ChatCircleDots,
    title: "Olumsuz yorumu ekibe ilet",
    desc: "Duygusu olumsuz yorumları anında ekip kanalına bildir.",
    trigger: "sentiment_negative",
    action: "notify_team",
  },
  {
    icon: CalendarBlank,
    title: "Hafta sonu boşluğunu doldur",
    desc: "Takvimde boş kalan günleri kuyruktaki içerikle tamamla.",
    trigger: "calendar_gap",
    action: "queue_evergreen",
  },
  {
    icon: Confetti,
    title: "Viral içeriği çapraz paylaş",
    desc: "Bir platformda patlayan içeriği diğer hesaplara uyarla.",
    trigger: "reach_above",
    action: "cross_post",
  },
];

export function RulesView({ rules }: { rules: Rule[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = React.useTransition();
  const [builderOpen, setBuilderOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    trigger: TRIGGER_OPTIONS[0].type as string,
    action: ACTION_OPTIONS[0].type as string,
  });

  const activeCount = rules.filter((r) => r.enabled).length;
  const totalRuns = rules.reduce((sum, r) => sum + r.runs, 0);
  const hoursSaved = Math.round(totalRuns * 0.4); // ~24 dk / çalıştırma

  const handleToggle = (rule: Rule) => {
    startTransition(async () => {
      await toggleRule(rule.id, !rule.enabled);
      router.refresh();
      toast(rule.enabled ? "Kural duraklatıldı" : "Kural etkinleştirildi");
    });
  };

  const handleDelete = (rule: Rule) => {
    startTransition(async () => {
      await deleteRule(rule.id);
      router.refresh();
      toast("Kural silindi");
    });
  };

  const handleTemplate = (t: (typeof TEMPLATES)[number]) => {
    startTransition(async () => {
      await createRule({
        name: t.title,
        trigger: { type: t.trigger, params: {} },
        action: { type: t.action, params: {} },
      });
      router.refresh();
      toast("Şablon eklendi");
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    startTransition(async () => {
      await createRule({
        name: form.name.trim(),
        trigger: { type: form.trigger, params: {} },
        action: { type: form.action, params: {} },
      });
      router.refresh();
      setBuilderOpen(false);
      setForm({
        name: "",
        trigger: TRIGGER_OPTIONS[0].type,
        action: ACTION_OPTIONS[0].type,
      });
      toast("Kural oluşturuldu");
    });
  };

  return (
    <>
      <PageHeader
        title="Otonom Kurallar"
        description="Çapraz-platform otomatik büyüme"
        actions={
          <DsButton size="sm" onClick={() => setBuilderOpen(true)}>
            <Plus size={15} weight="bold" /> Yeni kural
          </DsButton>
        }
      />

      <PageBody className="space-y-4">
        {/* stats */}
        <StatRow>
          <StatTile label="Aktif kural" value={String(activeCount)} icon={Lightning} />
          <StatTile label="Bu ay çalıştı" value={trNumber(totalRuns)} icon={Repeat} />
          <StatTile label="Kazanılan saat" value={`~${hoursSaved}`} icon={Clock} />
          <StatTile label="Toplam kural" value={String(rules.length)} icon={Lightning} />
        </StatRow>

        {/* rule list */}
        <div className="space-y-3">
          <SectionLabel>Kurallarım</SectionLabel>

          {rules.length === 0 ? (
            <Card>
              <EmptyState
                icon={Lightning}
                title="Henüz kuralın yok"
                description="İlk otonom kuralını oluştur, gerisini AI halletsin."
                action={
                  <DsButton size="sm" onClick={() => setBuilderOpen(true)}>
                    <Plus size={15} weight="bold" /> İlk kuralını oluştur
                  </DsButton>
                }
              />
            </Card>
          ) : (
            rules.map((rule) => (
              <Card key={rule.id}>
                <div className="flex items-start gap-4">
                  <Switch checked={rule.enabled} onChange={() => handleToggle(rule)} />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[var(--ds-text-title)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
                      {rule.name}
                    </h3>

                    {/* EĞER → İSE flow */}
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-stretch">
                      <div className="flex min-w-0 flex-1 items-start gap-2.5 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] px-3.5 py-2.5">
                        <Badge tone="neutral">Eğer</Badge>
                        <span className="text-[var(--ds-text-base)] leading-snug text-[var(--ds-text-2)]">
                          {triggerText(rule.trigger)}
                        </span>
                      </div>

                      <div className="hidden shrink-0 items-center justify-center px-1 sm:flex">
                        <ArrowRight size={16} className="text-[var(--ds-text-4)]" />
                      </div>
                      <div className="flex items-center justify-center sm:hidden">
                        <ArrowRight size={15} className="rotate-90 text-[var(--ds-text-4)]" />
                      </div>

                      <div className="flex min-w-0 flex-1 items-start gap-2.5 rounded-[var(--ds-radius)] border border-[color-mix(in_srgb,var(--color-accent)_22%,white)] bg-[color-mix(in_srgb,var(--color-accent)_7%,white)] px-3.5 py-2.5">
                        <Badge tone="accent">İse</Badge>
                        <span className="text-[var(--ds-text-base)] leading-snug text-[var(--color-accent-ink)]">
                          {actionText(rule.action)}
                        </span>
                      </div>
                    </div>

                    {/* meta */}
                    <div className="mt-3 flex items-center gap-4 text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
                      <span className="flex items-center gap-1.5">
                        <Repeat size={13} /> <span className="tnum">{trNumber(rule.runs)}</span> kez çalıştı
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} /> Son:{" "}
                        {rule.lastRunAt
                          ? new Date(rule.lastRunAt).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "short",
                            })
                          : "—"}
                      </span>
                    </div>
                  </div>

                  <DsButton
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => handleDelete(rule)}
                  >
                    <Trash size={14} /> Sil
                  </DsButton>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* templates */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <SectionLabel>Kural şablonları</SectionLabel>
            <span className="text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-3)]">
              Tek tıkla ekle
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TEMPLATES.map((t) => {
              const Icon = t.icon;
              return (
                <Card key={t.title} className="flex items-start gap-3.5">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-2)]">
                    <Icon size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                      {t.title}
                    </h3>
                    <p className="mt-0.5 text-[var(--ds-text-base)] leading-snug text-[var(--ds-text-3)]">
                      {t.desc}
                    </p>
                  </div>
                  <DsButton
                    variant="secondary"
                    size="sm"
                    disabled={pending}
                    onClick={() => handleTemplate(t)}
                  >
                    <Plus size={14} weight="bold" /> Ekle
                  </DsButton>
                </Card>
              );
            })}
          </div>
        </div>
      </PageBody>

      {/* builder modal */}
      {builderOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setBuilderOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-6 shadow-[var(--ds-shadow-pop)]"
          >
            <h2 className="text-[var(--ds-text-h)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
              Yeni kural
            </h2>
            <p className="mt-0.5 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
              Eğer–İse mantığıyla otomatik bir kural tanımla.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <FieldLabel>Kural adı</FieldLabel>
                <Input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Örn. Viral içeriği çapraz paylaş"
                />
              </div>

              <div>
                <FieldLabel>Eğer</FieldLabel>
                <Select
                  value={form.trigger}
                  onChange={(e) => setForm((f) => ({ ...f, trigger: e.target.value }))}
                >
                  {TRIGGER_OPTIONS.map((o) => (
                    <option key={o.type} value={o.type}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <FieldLabel>İse</FieldLabel>
                <Select
                  value={form.action}
                  onChange={(e) => setForm((f) => ({ ...f, action: e.target.value }))}
                >
                  {ACTION_OPTIONS.map((o) => (
                    <option key={o.type} value={o.type}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <DsButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setBuilderOpen(false)}
              >
                Vazgeç
              </DsButton>
              <DsButton type="submit" size="sm" disabled={pending || !form.name.trim()}>
                Kuralı oluştur
              </DsButton>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
