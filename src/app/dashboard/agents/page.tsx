"use client";

import * as React from "react";
import {
  Robot,
  TrendUp,
  ChatCircleDots,
  FileText,
  Lightbulb,
  Binoculars,
  Plus,
  Clock,
  X,
  Sparkle,
  ArrowRight,
  Eye,
  Trash,
  type Icon,
} from "@phosphor-icons/react";
import { Switch } from "@/components/ui/switch";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card } from "@/components/ds/card";
import { StatRow, StatTile } from "@/components/ds/stat";
import { Badge } from "@/components/ds/badge";
import { DsButton, IconButton } from "@/components/ds/button";
import { Input, Select, Textarea, FieldLabel } from "@/components/ds/field";
import { AGENTS, type Agent } from "@/lib/mock";
import { cn } from "@/lib/utils";

const ICONS: Record<Agent["icon"], Icon> = {
  trend: TrendUp,
  reply: ChatCircleDots,
  report: FileText,
  idea: Lightbulb,
  watch: Binoculars,
};

const ICON_OPTIONS: { value: Agent["icon"]; label: string }[] = [
  { value: "trend", label: "Trend" },
  { value: "idea", label: "Fikir" },
  { value: "reply", label: "Yanıt" },
  { value: "report", label: "Rapor" },
  { value: "watch", label: "İzleme" },
];

const SCHEDULES = ["Her gün 08:00", "Her gün 20:00", "Pazartesi 09:00", "Sürekli", "Haftalık"];

const TEMPLATES: { icon: Agent["icon"]; title: string; desc: string; schedule: string; task: string }[] = [
  { icon: "trend", title: "Trend Avcısı", desc: "Her gün trendleri tarar, taslak hazırlar", schedule: "Her gün 08:00", task: "Nişindeki trendleri tara, 3 taslak hazırla, onayına sun" },
  { icon: "reply", title: "Yorum Yanıtlayıcı", desc: "Yorumlara marka sesinde yanıt üretir", schedule: "Sürekli", task: "Yeni yorumlara marka sesinde taslak yanıt üret" },
  { icon: "report", title: "Otomatik Raporcu", desc: "Periyodik müşteri raporu hazırlar", schedule: "Pazartesi 09:00", task: "Geçen haftanın özetini çıkar, müşterilere gönder" },
  { icon: "idea", title: "Fikir Üreticisi", desc: "Haftalık içerik fikirleri sunar", schedule: "Haftalık", task: "Markaya özgü 6 içerik fikri üret, formatlarıyla öner" },
];

const ENABLED_KEY = "postly:agents:enabled";
const CUSTOM_KEY = "postly:agents:custom";

type DraftSample = { title: string; format?: string; angle?: string };

export default function AgentsPage() {
  // başlangıç: mock ajanlar + localStorage'tan eklenenler
  const [agents, setAgents] = React.useState<Agent[]>(AGENTS);

  // modallar
  const [configOpen, setConfigOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    schedule: SCHEDULES[0],
    task: "",
    icon: "trend" as Agent["icon"],
  });
  const [detail, setDetail] = React.useState<Agent | null>(null);

  // hydrate from storage
  React.useEffect(() => {
    let custom: Agent[] = [];
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) custom = parsed;
      }
    } catch {
      /* yoksay */
    }
    let enabledMap: Record<string, boolean> = {};
    try {
      const raw = localStorage.getItem(ENABLED_KEY);
      if (raw) enabledMap = JSON.parse(raw);
    } catch {
      /* yoksay */
    }
    setAgents(
      [...AGENTS, ...custom].map((a) => ({
        ...a,
        enabled: enabledMap[a.id] ?? a.enabled,
      })),
    );
  }, []);

  const active = agents.filter((a) => a.enabled).length;
  const custom = agents.filter((a) => !AGENTS.some((m) => m.id === a.id));

  function persistEnabled(next: Agent[]) {
    try {
      const map: Record<string, boolean> = {};
      next.forEach((a) => (map[a.id] = a.enabled));
      localStorage.setItem(ENABLED_KEY, JSON.stringify(map));
    } catch {
      /* yoksay */
    }
  }

  function persistCustom(next: Agent[]) {
    try {
      const onlyCustom = next.filter((a) => !AGENTS.some((m) => m.id === a.id));
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(onlyCustom));
    } catch {
      /* yoksay */
    }
  }

  function toggle(id: string) {
    setAgents((prev) => {
      const next = prev.map((ag) => (ag.id === id ? { ...ag, enabled: !ag.enabled } : ag));
      persistEnabled(next);
      return next;
    });
  }

  function openNew(prefill?: Partial<typeof form>) {
    setForm({
      name: prefill?.name ?? "",
      schedule: prefill?.schedule ?? SCHEDULES[0],
      task: prefill?.task ?? "",
      icon: prefill?.icon ?? "trend",
    });
    setConfigOpen(true);
  }

  function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name || !form.task.trim()) return;
    const agent: Agent = {
      id: `custom-${Date.now()}`,
      name,
      enabled: true,
      schedule: form.schedule,
      task: form.task.trim(),
      lastRun: "Hiç",
      drafts: 0,
      icon: form.icon,
    };
    setAgents((prev) => {
      const next = [...prev, agent];
      persistCustom(next);
      persistEnabled(next);
      return next;
    });
    setConfigOpen(false);
  }

  function onDelete(id: string) {
    setAgents((prev) => {
      const next = prev.filter((a) => a.id !== id);
      persistCustom(next);
      persistEnabled(next);
      return next;
    });
  }

  return (
    <>
      <PageHeader
        title="AI Ajanlar"
        description="Ajanlarını tasarla — her birinin ne üreteceğini önizle"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }, { label: "AI Ajanlar" }]}
        actions={
          <DsButton variant="primary" size="sm" onClick={() => openNew()}>
            <Plus size={16} weight="bold" /> Yeni ajan
          </DsButton>
        }
      />
      <PageBody className="space-y-4">
        {/* hero — dürüst: ajan motoru henüz otonom çalışmıyor */}
        <Card padded={false} className="relative overflow-hidden border-0 bg-[var(--color-ink)] p-6">
          <div className="pointer-events-none absolute right-[-4%] top-[-40%] h-[240px] w-[240px] rounded-full bg-[radial-gradient(circle,rgba(0,113,227,0.35),transparent_60%)] blur-3xl" />
          <div className="relative flex items-start gap-4">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-white/10">
              <Robot size={22} weight="fill" className="text-[#5aa9f5]" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-[var(--ds-text-h)] font-semibold tracking-[-0.01em] text-white">Ajanlarını tasarla ve önizle</h2>
                <Badge tone="neutral" className="border-white/15 bg-white/10 text-white/70">Önizleme</Badge>
              </div>
              <p className="mt-1 text-[var(--ds-text-md)] text-white/55">
                Her ajanın görevini, programını ve üreteceği örnek taslakları gör. Ajanlar
                şimdilik otomatik çalışmaz — &ldquo;Önizle&rdquo; ile ne üreteceklerini canlı dene.
              </p>
            </div>
          </div>
        </Card>

        {/* stats */}
        <StatRow>
          <StatTile label="Açık ajan" value={String(active)} icon={Robot} />
          <StatTile label="Toplam ajan" value={String(agents.length)} icon={Lightbulb} />
        </StatRow>

        {/* agent list */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <h3 className="text-[var(--ds-text-title)] font-semibold text-[var(--ds-text)]">Ajanların</h3>
          </div>
          <div className="space-y-3">
            {agents.map((a) => {
              const Ico = ICONS[a.icon];
              const isCustom = custom.some((c) => c.id === a.id);
              return (
                <Card key={a.id} padded={false} className="p-4">
                  <div className="flex items-start gap-3.5">
                    <div className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-[var(--ds-radius)]",
                      a.enabled ? "bg-[color-mix(in_srgb,var(--color-accent)_12%,white)]" : "bg-[var(--ds-bg-subtle)]",
                    )}>
                      <Ico size={20} weight="fill" className={a.enabled ? "text-[var(--color-accent)]" : "text-[var(--ds-text-3)]"} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{a.name}</span>
                        <Badge tone="neutral">{a.schedule}</Badge>
                        {isCustom && <Badge tone="accent">Senin</Badge>}
                      </div>
                      <p className="mt-1 text-[var(--ds-text-base)] leading-[1.5] text-[var(--ds-text-3)]">{a.task}</p>
                      <div className="mt-2.5 flex items-center gap-3 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> Otomatik çalıştırma yakında — önizleyebilirsin
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <DsButton variant="secondary" size="sm" onClick={() => setDetail(a)}>
                        <Eye size={15} /> Önizle
                      </DsButton>
                      {isCustom && (
                        <IconButton aria-label="Ajanı sil" title="Sil" onClick={() => onDelete(a.id)}>
                          <Trash size={15} />
                        </IconButton>
                      )}
                      <Switch checked={a.enabled} onChange={() => toggle(a.id)} />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* templates */}
        <div>
          <h3 className="mb-3 text-[var(--ds-text-title)] font-semibold text-[var(--ds-text)]">Hazır ajan şablonları</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {TEMPLATES.map((t) => {
              const Ico = ICONS[t.icon];
              return (
                <Card key={t.title} padded={false} className="flex items-center gap-3.5 p-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-bg-subtle)]">
                    <Ico size={19} weight="fill" className="text-[var(--color-accent)]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{t.title}</div>
                    <div className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">{t.desc}</div>
                  </div>
                  <DsButton
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      openNew({ name: t.title, schedule: t.schedule, task: t.task, icon: t.icon })
                    }
                  >
                    Şablonu kullan
                  </DsButton>
                </Card>
              );
            })}
          </div>
        </div>
      </PageBody>

      {/* yeni / şablon ajan modalı */}
      {configOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4"
          onClick={() => setConfigOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={onCreate}
            className="w-full max-w-md space-y-3.5 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">Yeni ajan</h3>
              <IconButton type="button" aria-label="Kapat" onClick={() => setConfigOpen(false)}>
                <X size={16} weight="bold" />
              </IconButton>
            </div>

            <div>
              <FieldLabel>Ad</FieldLabel>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Sabah Trend Avcısı"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Program</FieldLabel>
                <Select
                  value={form.schedule}
                  onChange={(e) => setForm((f) => ({ ...f, schedule: e.target.value }))}
                >
                  {SCHEDULES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <FieldLabel>Simge</FieldLabel>
                <Select
                  value={form.icon}
                  onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value as Agent["icon"] }))}
                >
                  {ICON_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <FieldLabel>Görev tanımı</FieldLabel>
              <Textarea
                required
                rows={3}
                value={form.task}
                onChange={(e) => setForm((f) => ({ ...f, task: e.target.value }))}
                placeholder="Nişindeki trendleri tara, 3 taslak hazırla, onayına sun"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <DsButton type="submit" variant="primary" size="sm">
                <Plus size={16} weight="bold" /> Ajanı ekle
              </DsButton>
              <DsButton type="button" variant="ghost" size="sm" onClick={() => setConfigOpen(false)}>
                Vazgeç
              </DsButton>
            </div>
          </form>
        </div>
      )}

      {/* ajan önizleme modalı */}
      {detail && <AgentPreview agent={detail} onClose={() => setDetail(null)} />}
    </>
  );
}

/* ---- Ajan önizleme: ne üreteceğini /api/ai/generate ile canlı göster ---- */
function AgentPreview({ agent, onClose }: { agent: Agent; onClose: () => void }) {
  const Ico = ICONS[agent.icon];
  const [loading, setLoading] = React.useState(false);
  const [drafts, setDrafts] = React.useState<DraftSample[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "ideas", topic: agent.task, count: 4 }),
      });
      if (!res.ok) throw new Error("istek başarısız");
      const data = await res.json();
      const items = Array.isArray(data.items) ? (data.items as DraftSample[]) : [];
      setDrafts(items);
    } catch {
      setError("Örnek taslaklar üretilemedi. Tekrar dene.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg space-y-4 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[color-mix(in_srgb,var(--color-accent)_12%,white)]">
              <Ico size={20} weight="fill" className="text-[var(--color-accent)]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">{agent.name}</h3>
                <Badge tone="neutral">{agent.schedule}</Badge>
              </div>
              <p className="mt-0.5 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">{agent.task}</p>
            </div>
          </div>
          <IconButton aria-label="Kapat" onClick={onClose}>
            <X size={16} weight="bold" />
          </IconButton>
        </div>

        <div className="rounded-[var(--ds-radius)] bg-[var(--ds-bg-subtle)] p-3.5 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
          <div className="mb-1.5 font-medium text-[var(--ds-text-2)]">Bu ajan {agent.schedule.toLowerCase()} şunu yapardı:</div>
          {agent.task}
        </div>

        <div className="flex items-center justify-between">
          <span className="ds-eyebrow">Örnek taslaklar</span>
          <Badge tone="neutral">Önizleme · canlı çalışmıyor</Badge>
        </div>

        {drafts === null ? (
          <div className="rounded-[var(--ds-radius-lg)] border border-dashed border-[var(--ds-border)] p-6 text-center">
            <p className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
              Bu ajanın üreteceği örnek taslakları gör.
            </p>
            <DsButton variant="primary" size="sm" className="mt-3" disabled={loading} onClick={generate}>
              <Sparkle size={15} weight="fill" /> {loading ? "Üretiliyor…" : "Örnek taslak üret"}
            </DsButton>
          </div>
        ) : (
          <div className="space-y-2">
            {drafts.map((d, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-3"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--ds-text-xs)] font-bold tnum text-[var(--color-accent-ink)]">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{d.title}</p>
                  {(d.format || d.angle) && (
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {d.format && <Badge tone="accent">{d.format}</Badge>}
                      {d.angle && <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">{d.angle}</span>}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <DsButton variant="ghost" size="sm" disabled={loading} onClick={generate}>
              <Sparkle size={14} /> Yeniden üret
            </DsButton>
          </div>
        )}

        {error && <p className="text-[var(--ds-text-sm)] text-[var(--color-red)]">{error}</p>}

        <div className="flex items-center gap-2 border-t border-[var(--ds-border)] pt-3.5 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
          <ArrowRight size={14} />
          Otonom çalıştırma motoru hazırlandığında bu ajan taslakları otomatik onay kuyruğuna düşürür.
        </div>
      </div>
    </div>
  );
}
