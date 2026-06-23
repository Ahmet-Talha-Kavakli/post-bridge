"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  Plus,
  X,
  Trash,
  Sparkle,
  CalendarBlank,
  Stack,
  Tag,
  Lightning,
  Info,
  PaperPlaneTilt,
} from "@phosphor-icons/react";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import {
  createTimeSlot,
  deleteTimeSlot,
  addToQueue,
  createCategory,
  deleteCategory,
} from "@/lib/actions/queue";
import { bestTimesForPlatforms, WEEKDAY_LABELS } from "@/lib/best-time";
import type { PostView } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card, CardHeader } from "@/components/ds/card";
import { StatTile, StatRow } from "@/components/ds/stat";
import { Badge } from "@/components/ds/badge";
import { DsButton, IconButton } from "@/components/ds/button";
import { Select, FieldLabel, Input } from "@/components/ds/field";
import { EmptyState } from "@/components/ds/empty";
import { useToast } from "@/components/ds/toast";

const pk = (s: string) => s as PlatformKey;

// Hafta sütun sırası: Pzt..Paz. WEEKDAY_LABELS is Sun=0 indexli.
// Görsel sıra için weekday değerleri: 1,2,3,4,5,6,0
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const COL_LABELS = WEEK_ORDER.map((w) => WEEKDAY_LABELS[w]);

const CATEGORY_COLORS = [
  "#0071e3",
  "#1a7431",
  "#b25e00",
  "#c0271f",
  "#7d3bbd",
  "#0a7e8c",
  "#d6336c",
  "#5c5f66",
];

interface Slot {
  id: string;
  weekday: number;
  hour: number;
  minute: number;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
}
interface Category {
  id: string;
  name: string;
  color: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const hhmm = (h: number, m: number) => `${pad(h)}:${pad(m)}`;

const DAY_LONG: Record<number, string> = {
  0: "Pazar",
  1: "Pazartesi",
  2: "Salı",
  3: "Çarşamba",
  4: "Perşembe",
  5: "Cuma",
  6: "Cumartesi",
};

function fmtScheduled(iso: string) {
  const d = new Date(iso);
  return `${DAY_LONG[d.getDay()]} ${hhmm(d.getHours(), d.getMinutes())}`;
}

export function QueueView({
  slots,
  categories,
  posts,
  platforms,
}: {
  slots: Slot[];
  categories: Category[];
  posts: PostView[];
  platforms: string[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [showSlotModal, setShowSlotModal] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const refresh = () => router.refresh();

  const scheduled = React.useMemo(
    () =>
      posts
        .filter((p) => p.status === "scheduled" && p.scheduledAt)
        .sort((a, b) => (a.scheduledAt! < b.scheduledAt! ? -1 : 1)),
    [posts],
  );
  const drafts = React.useMemo(() => posts.filter((p) => p.status === "draft"), [posts]);

  // Slotları saat:dakika satırlarına grupla.
  const rows = React.useMemo(() => {
    const byTime = new Map<string, Map<number, Slot>>();
    for (const s of slots) {
      const key = hhmm(s.hour, s.minute);
      if (!byTime.has(key)) byTime.set(key, new Map());
      byTime.get(key)!.set(s.weekday, s);
    }
    return [...byTime.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  }, [slots]);

  const best = React.useMemo(
    () => bestTimesForPlatforms(platforms, 8),
    [platforms],
  );

  // mevcut slotları (weekday-hour) set olarak, "ekli" işareti için
  const slotKeys = React.useMemo(
    () => new Set(slots.map((s) => `${s.weekday}-${s.hour}`)),
    [slots],
  );

  const weeklyCapacity = slots.length; // haftalık toplam yayın saati

  async function handleDeleteSlot(id: string) {
    setBusy(true);
    await deleteTimeSlot(id);
    setBusy(false);
    toast("Yayın saati silindi", "info");
    refresh();
  }

  async function handleAddToQueue(postId: string) {
    setBusy(true);
    const res = await addToQueue(postId);
    setBusy(false);
    if (res.ok && res.scheduledAt) {
      toast(`Kuyruğa eklendi · ${fmtScheduled(res.scheduledAt)}`, "success");
      refresh();
    } else {
      toast(res.error ?? "Kuyruğa eklenemedi", "error");
    }
  }

  async function handleAddBest(weekday: number, hour: number) {
    setBusy(true);
    await createTimeSlot(weekday, hour, 0, null);
    setBusy(false);
    toast(`${DAY_LONG[weekday]} ${hhmm(hour, 0)} eklendi`, "success");
    refresh();
  }

  return (
    <>
      <PageHeader
        title="Yayın Kuyruğu"
        description="Haftalık yayın saatlerini belirle, gönderileri otomatik sıraya diz."
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }, { label: "Kuyruk" }]}
        actions={
          <DsButton size="sm" onClick={() => setShowSlotModal(true)}>
            <Plus size={15} weight="bold" /> Saat ekle
          </DsButton>
        }
      />

      <PageBody className="space-y-5">
        <StatRow>
          <StatTile label="Yayın saati" value={slots.length} icon={Clock} hint="haftalık slot" />
          <StatTile label="Kuyrukta" value={scheduled.length} icon={Stack} hint="planlanmış gönderi" />
          <StatTile label="Kategori" value={categories.length} icon={Tag} hint="içerik türü" />
          <StatTile
            label="Haftalık kapasite"
            value={weeklyCapacity}
            icon={Lightning}
            hint="gönderi / hafta"
          />
        </StatRow>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          {/* Sol: yayın takvimi grid + kuyruk listesi */}
          <div className="space-y-5">
            <Card padded={false}>
              <div className="p-5">
                <CardHeader
                  title="Yayın takvimi"
                  description="Haftanın hangi gün ve saatlerinde yayın yapılacağı."
                />
              </div>
              {slots.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="Henüz yayın saati yok"
                  description="Bir yayın saati ekle; gönderiler kuyruğa eklendiğinde sıradaki boş slota otomatik yerleşsin."
                  action={
                    <DsButton size="sm" onClick={() => setShowSlotModal(true)}>
                      <Plus size={15} weight="bold" /> İlk saati ekle
                    </DsButton>
                  }
                  className="pb-10"
                />
              ) : (
                <div className="overflow-x-auto">
                  <div className="min-w-[640px] border-t border-[var(--ds-border)]">
                    {/* başlık satırı */}
                    <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-[var(--ds-border-faint)] bg-[var(--ds-bg-subtle)]">
                      <div className="px-2 py-2 text-[var(--ds-text-xs)] font-medium text-[var(--ds-text-4)]">
                        Saat
                      </div>
                      {COL_LABELS.map((lbl) => (
                        <div
                          key={lbl}
                          className="px-2 py-2 text-center text-[var(--ds-text-sm)] font-semibold text-[var(--ds-text-3)]"
                        >
                          {lbl}
                        </div>
                      ))}
                    </div>
                    {rows.map(([time, byDay]) => (
                      <div
                        key={time}
                        className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-[var(--ds-border-faint)] last:border-b-0"
                      >
                        <div className="flex items-center px-2 py-2 text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-3)] tnum">
                          {time}
                        </div>
                        {WEEK_ORDER.map((wd) => {
                          const s = byDay.get(wd);
                          return (
                            <div
                              key={wd}
                              className="border-l border-[var(--ds-border-faint)] p-1.5"
                            >
                              {s && <SlotChip slot={s} onDelete={handleDeleteSlot} busy={busy} />}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Sıradaki gönderiler */}
            <Card padded={false}>
              <div className="p-5">
                <CardHeader
                  title="Sıradaki gönderiler"
                  description="Planlanmış gönderiler, yayın saatine göre sıralı."
                  action={<Badge tone="neutral">{scheduled.length}</Badge>}
                />
              </div>
              {scheduled.length === 0 ? (
                <EmptyState
                  icon={PaperPlaneTilt}
                  title="Kuyruk boş"
                  description="Taslaklardan 'Kuyruğa ekle' diyerek sıradaki boş slota gönderi at."
                  className="pb-10"
                />
              ) : (
                <div className="border-t border-[var(--ds-border)]">
                  {scheduled.map((p, i) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 border-b border-[var(--ds-border-faint)] px-5 py-3 last:border-b-0"
                    >
                      <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--ds-bg-subtle)] text-[var(--ds-text-sm)] font-semibold text-[var(--ds-text-3)] tnum">
                        {i + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[var(--ds-text-md)] text-[var(--ds-text)]">
                          {p.caption || "(başlıksız)"}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          {p.platforms.slice(0, 4).map((pl, idx) => (
                            <PlatformLogo key={idx} platform={pk(pl)} size={13} />
                          ))}
                        </div>
                      </div>
                      <Badge tone="accent" dot>
                        {fmtScheduled(p.scheduledAt!)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Taslaklar — kuyruğa ekle */}
            {drafts.length > 0 && (
              <Card padded={false}>
                <div className="p-5">
                  <CardHeader
                    title="Taslaklar"
                    description="Kuyruğa ekle dediğinde sıradaki ilk boş yayın saatine yerleşir."
                    action={<Badge tone="neutral">{drafts.length}</Badge>}
                  />
                </div>
                <div className="border-t border-[var(--ds-border)]">
                  {drafts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 border-b border-[var(--ds-border-faint)] px-5 py-3 last:border-b-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[var(--ds-text-md)] text-[var(--ds-text)]">
                          {p.caption || "(başlıksız)"}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          {p.platforms.slice(0, 4).map((pl, idx) => (
                            <PlatformLogo key={idx} platform={pk(pl)} size={13} />
                          ))}
                          {p.platforms.length === 0 && (
                            <span className="text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">
                              taslak
                            </span>
                          )}
                        </div>
                      </div>
                      <DsButton
                        variant="secondary"
                        size="sm"
                        disabled={busy || slots.length === 0}
                        onClick={() => handleAddToQueue(p.id)}
                      >
                        <Plus size={14} weight="bold" /> Kuyruğa ekle
                      </DsButton>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sağ: önerilen saatler + kategoriler */}
          <div className="space-y-5">
            <Card padded={false}>
              <div className="p-5">
                <CardHeader
                  title="Önerilen saatler"
                  description="Bağlı platformların TR kitle tepe saatleri."
                  action={<Sparkle size={16} weight="fill" className="text-[var(--color-accent)]" />}
                />
              </div>
              <div className="border-t border-[var(--ds-border)]">
                {best.map((b, i) => {
                  const added = slotKeys.has(`${b.weekday}-${b.hour}`);
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-3 border-b border-[var(--ds-border-faint)] px-4 py-2.5 last:border-b-0"
                    >
                      <ScoreBadge score={b.score} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">
                          {DAY_LONG[b.weekday]}
                        </div>
                        <div className="text-[var(--ds-text-sm)] text-[var(--ds-text-3)] tnum">
                          {hhmm(b.hour, 0)}
                        </div>
                      </div>
                      {added ? (
                        <Badge tone="green">Ekli</Badge>
                      ) : (
                        <DsButton
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => handleAddBest(b.weekday, b.hour)}
                        >
                          <Plus size={13} weight="bold" /> Ekle
                        </DsButton>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex items-start gap-2 px-4 py-3 text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">
                <Info size={13} className="mt-px shrink-0" />
                <span>
                  Bu saatler sezgisel TR kitle eğilimlerine dayalı; gerçek analitik biriktikçe
                  kişiselleşir.
                </span>
              </div>
            </Card>

            <CategoriesCard categories={categories} onRefresh={refresh} />
          </div>
        </div>
      </PageBody>

      {showSlotModal && (
        <SlotModal
          categories={categories}
          onClose={() => setShowSlotModal(false)}
          onAdded={refresh}
        />
      )}
    </>
  );
}

function SlotChip({
  slot,
  onDelete,
  busy,
}: {
  slot: Slot;
  onDelete: (id: string) => void;
  busy: boolean;
}) {
  const color = slot.categoryColor ?? "#0071e3";
  return (
    <div
      className="group/chip flex items-center gap-1.5 rounded-[var(--ds-radius-sm)] border px-2 py-1"
      style={{
        borderColor: `color-mix(in srgb, ${color} 28%, white)`,
        background: `color-mix(in srgb, ${color} 9%, white)`,
      }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
      <span className="min-w-0 flex-1 truncate text-[var(--ds-text-xs)] font-medium text-[var(--ds-text-2)]">
        {slot.categoryName ?? "Genel"}
      </span>
      <button
        onClick={() => onDelete(slot.id)}
        disabled={busy}
        aria-label="Slotu sil"
        className="shrink-0 text-[var(--ds-text-4)] opacity-0 transition-opacity hover:text-[var(--color-red)] group-hover/chip:opacity-100"
      >
        <X size={12} weight="bold" />
      </button>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const tone = score >= 90 ? "green" : score >= 80 ? "accent" : "neutral";
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-sm)] font-semibold tnum",
        tone === "green"
          ? "bg-[color-mix(in_srgb,var(--color-green)_13%,white)] text-[#1a7431]"
          : tone === "accent"
            ? "bg-[color-mix(in_srgb,var(--color-accent)_11%,white)] text-[var(--color-accent-ink)]"
            : "bg-[var(--ds-panel-2)] text-[var(--ds-text-3)]",
      )}
    >
      {score}
    </span>
  );
}

function CategoriesCard({
  categories,
  onRefresh,
}: {
  categories: Category[];
  onRefresh: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = React.useState("");
  const [color, setColor] = React.useState(CATEGORY_COLORS[0]);
  const [busy, setBusy] = React.useState(false);

  async function add() {
    if (!name.trim()) return;
    setBusy(true);
    await createCategory(name.trim(), color);
    setBusy(false);
    setName("");
    toast("Kategori eklendi", "success");
    onRefresh();
  }

  async function remove(id: string, n: string) {
    setBusy(true);
    await deleteCategory(id);
    setBusy(false);
    toast(`"${n}" silindi`, "info");
    onRefresh();
  }

  return (
    <Card padded={false}>
      <div className="p-5">
        <CardHeader title="Kategoriler" description="İçerik türlerini renkle ayır." />
      </div>
      <div className="border-t border-[var(--ds-border)] px-5 py-4">
        {categories.length === 0 ? (
          <p className="mb-4 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
            Henüz kategori yok. İlkini ekle.
          </p>
        ) : (
          <div className="mb-4 space-y-1.5">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-2 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border-faint)] px-2.5 py-1.5"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: c.color }}
                />
                <span className="min-w-0 flex-1 truncate text-[var(--ds-text-md)] text-[var(--ds-text)]">
                  {c.name}
                </span>
                <button
                  onClick={() => remove(c.id, c.name)}
                  disabled={busy}
                  aria-label="Kategori sil"
                  className="shrink-0 text-[var(--ds-text-4)] hover:text-[var(--color-red)]"
                >
                  <Trash size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <FieldLabel>Yeni kategori</FieldLabel>
        <div className="flex items-center gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ör. Eğitim"
            onKeyDown={(e) => e.key === "Enter" && !busy && add()}
          />
          <DsButton size="sm" disabled={busy || !name.trim()} onClick={add}>
            <Plus size={14} weight="bold" />
          </DsButton>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Renk ${c}`}
              className={cn(
                "h-6 w-6 rounded-full border transition-transform",
                color === c
                  ? "scale-110 border-[var(--ds-text)] ring-2 ring-[var(--ds-border)]"
                  : "border-[var(--ds-border)]",
              )}
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

function SlotModal({
  categories,
  onClose,
  onAdded,
}: {
  categories: Category[];
  onClose: () => void;
  onAdded: () => void;
}) {
  const { toast } = useToast();
  const [weekday, setWeekday] = React.useState(1);
  const [time, setTime] = React.useState("09:00");
  const [categoryId, setCategoryId] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function save() {
    const [h, m] = time.split(":").map((x) => parseInt(x, 10));
    if (Number.isNaN(h) || Number.isNaN(m)) {
      toast("Geçerli bir saat gir", "error");
      return;
    }
    setBusy(true);
    await createTimeSlot(weekday, h, m, categoryId || null);
    setBusy(false);
    toast(`${DAY_LONG[weekday]} ${time} eklendi`, "success");
    onAdded();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-black/30 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">
            <Clock size={18} weight="fill" className="text-[var(--color-accent)]" /> Yayın saati ekle
          </div>
          <button
            onClick={onClose}
            className="grid h-7 w-7 place-items-center rounded-full text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]"
          >
            <X size={15} weight="bold" />
          </button>
        </div>

        <FieldLabel>Gün</FieldLabel>
        <Select
          value={String(weekday)}
          onChange={(e) => setWeekday(parseInt(e.target.value, 10))}
          className="mb-4"
        >
          {WEEK_ORDER.map((wd) => (
            <option key={wd} value={wd}>
              {DAY_LONG[wd]}
            </option>
          ))}
        </Select>

        <FieldLabel>Saat</FieldLabel>
        <Input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="mb-4"
        />

        <FieldLabel>Kategori (opsiyonel)</FieldLabel>
        <Select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="mb-5"
        >
          <option value="">Genel</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <div className="flex justify-end gap-2">
          <DsButton variant="ghost" size="sm" onClick={onClose}>
            İptal
          </DsButton>
          <DsButton size="sm" disabled={busy} onClick={save}>
            <Plus size={14} weight="bold" /> Ekle
          </DsButton>
        </div>
      </div>
    </div>
  );
}
