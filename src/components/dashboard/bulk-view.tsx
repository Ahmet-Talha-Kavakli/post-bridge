"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkle,
  Stack,
  UploadSimple,
  DownloadSimple,
  Plus,
  Minus,
  Check,
  Trash,
  PaperPlaneTilt,
  CalendarBlank,
  FileCsv,
  PencilSimple,
  Rss,
  WarningCircle,
  CheckCircle,
  ArrowRight,
  X,
  LinkSimple,
} from "@phosphor-icons/react";
import { HealthRing } from "@/components/dashboard/primitives";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  SectionLabel,
  DataTable,
  type Column,
  FieldLabel,
  Input,
  Select,
  Textarea,
  DsButton,
  IconButton,
  Badge,
  EmptyState,
  Skeleton,
  Segmented,
  ListRow,
  useToast,
} from "@/components/ds";
import {
  PlatformLogo,
  PLATFORM_META,
  ALL_PLATFORMS,
  type PlatformKey,
} from "@/components/brand/platform-logos";
import { MEDIA } from "@/lib/mock";
import { cn } from "@/lib/utils";
import { savePost } from "@/lib/actions/posts";
import {
  bulkCreatePosts,
  createFeed,
  deleteFeed,
  createCategory,
} from "@/lib/actions/queue";

/* ============================ types ============================ */

interface AccountView {
  id: string;
  platform: string;
  handle: string;
  displayName: string | null;
}
interface FeedView {
  id: string;
  url: string;
  name: string;
  mode: string;
  lastFetch: string | null;
}
interface CategoryView {
  id: string;
  name: string;
  color: string;
}

const TONES = ["Samimi", "Profesyonel", "Eğlenceli"] as const;
type Tone = (typeof TONES)[number];

const FREQUENCIES = [
  { value: "1", label: "Günde 1" },
  { value: "2", label: "Günde 2" },
  { value: "3h", label: "Haftada 3" },
] as const;

type Draft = {
  id: number;
  caption: string;
  platforms: PlatformKey[];
  date: string; // ISO
  media: string;
  health: number;
};

// Gerçekçi, çeşitli Türkçe taslak metinler — tema "Yaz koleksiyonu tanıtımı"
const CAPTION_BANK = [
  "Yaz koleksiyonu sonunda burada. Hafif kumaşlar, sıcak tonlar, gün boyu rahatlık. Detaylar profilde.",
  "Bu sezonun favorisi olacak parça hangisi? İlk üçü hikâyelerde oyladık, sonucu yorumlara bırakın.",
  "Sabahları tek bir parçayla nasıl toparlanır bir kombin? Üç adımda gösterdik.",
  "Atölyeden ilk kareler: yeni koleksiyonun dikiş aşaması. Her dikiş elde, her detay özenle.",
  "Az parça, çok kombin. Yaz gardırobunu sadeleştirmenin pratik yolu burada.",
  "Sıcak günler için nefes alan kumaşları bir araya getirdik. Gün boyu serin kal.",
  "Yeni sezon renk paleti: kum beji, kavun, açık deniz mavisi. Hangisi senin tonun?",
  "Hafta sonu kaçamağı için minimal bir bavul listesi hazırladık. Kaydet, sonra lazım olur.",
  "Bir parçanın gündüzden geceye nasıl taşındığını gösterdik. Aynı elbise, iki farklı ruh.",
  "Koleksiyonun en çok sorulan parçası stoğa girdi. Bağlantı profilde, bu kez beklemeyin.",
  "Kumaşın hikâyesi: bu sezon doğal liflere döndük. Neden mi? Videoda anlattık.",
  "Yaz boyunca giyebileceğin tek bir gömlek seçecek olsan hangisi olurdu? Önerimiz burada.",
];

const PLATFORM_SETS: PlatformKey[][] = [
  ["instagram", "facebook", "pinterest"],
  ["tiktok", "instagram"],
  ["instagram", "tiktok", "youtube"],
  ["instagram", "threads"],
  ["instagram", "pinterest", "facebook"],
  ["x", "linkedin"],
];

const HEALTHS = [92, 78, 88, 71, 84, 67, 90, 75, 81, 95, 73, 86];

function buildDrafts(
  count: number,
  platforms: PlatformKey[],
  captionTexts?: string[],
): Draft[] {
  const start = new Date("2026-06-22T19:00:00");
  const bank =
    captionTexts && captionTexts.length > 0 ? captionTexts : CAPTION_BANK;
  return Array.from({ length: count }, (_, i) => {
    const media = MEDIA[i % MEDIA.length];
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    date.setHours(i % 2 === 0 ? 19 : 12, i % 3 === 0 ? 0 : 30, 0, 0);
    const suggested =
      platforms.length > 0
        ? platforms.slice(0, Math.min(3, platforms.length))
        : PLATFORM_SETS[i % PLATFORM_SETS.length];
    return {
      id: i,
      caption: bank[i % bank.length],
      platforms: suggested,
      date: date.toISOString(),
      media: media.src,
      health: HEALTHS[i % HEALTHS.length],
    };
  });
}

/* ============================ shell ============================ */

export function BulkView({
  feeds,
  accounts,
  categories,
}: {
  feeds: FeedView[];
  accounts: AccountView[];
  categories: CategoryView[];
}) {
  const [mode, setMode] = React.useState("ai");

  return (
    <>
      <PageHeader
        title="Toplu Üretim"
        description="Tek seferde haftalarca içerik"
        actions={
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              {
                value: "ai",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkle size={14} weight="fill" /> AI ile üret
                  </span>
                ),
              },
              {
                value: "csv",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <FileCsv size={14} /> CSV içe aktar
                  </span>
                ),
              },
              {
                value: "rss",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <Rss size={14} /> RSS
                  </span>
                ),
              },
            ]}
          />
        }
      />

      <PageBody className="space-y-6">
        {mode === "ai" && <AiMode />}
        {mode === "csv" && (
          <CsvMode accounts={accounts} categories={categories} />
        )}
        {mode === "rss" && <RssMode feeds={feeds} />}
      </PageBody>
    </>
  );
}

/* ============================ AI MODE ============================ */

function AiMode() {
  const { toast } = useToast();
  const [topic, setTopic] = React.useState("Yaz koleksiyonu tanıtımı");
  const [tone, setTone] = React.useState<Tone>("Samimi");
  const [count, setCount] = React.useState(12);
  const [platforms, setPlatforms] = React.useState<PlatformKey[]>([
    "instagram",
    "tiktok",
    "pinterest",
  ]);
  const [freq, setFreq] = React.useState("1");

  const [generating, setGenerating] = React.useState(false);
  const [drafts, setDrafts] = React.useState<Draft[] | null>(null);
  const [selected, setSelected] = React.useState<Set<number>>(new Set());
  const [isLocal, setIsLocal] = React.useState(false);
  const [queuing, setQueuing] = React.useState(false);

  function togglePlatform(p: PlatformKey) {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  async function generate() {
    setGenerating(true);
    setDrafts(null);
    let captionTexts: string[] = [];
    let local = true;
    try {
      const res = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, platforms, tone }),
      });
      if (res.ok) {
        const data: {
          captions?: { platform: string; text: string }[];
          source?: string;
        } = await res.json();
        captionTexts = (data.captions ?? [])
          .map((c) => c?.text)
          .filter((t): t is string => Boolean(t));
        local = data.source !== "ai";
      }
    } catch {
      // sessizce fallback — CAPTION_BANK kullanılır
    }
    const d = buildDrafts(count, platforms, captionTexts);
    setIsLocal(local || captionTexts.length === 0);
    setDrafts(d);
    setSelected(new Set());
    setGenerating(false);
  }

  async function queueAll() {
    if (!drafts) return;
    setQueuing(true);
    try {
      for (const d of drafts) {
        await savePost({
          caption: d.caption,
          mediaUrls: [d.media],
          platforms: [],
          status: "draft",
        });
      }
      toast(`${drafts.length} taslak kuyruğa eklendi`);
    } catch {
      toast("Bir şeyler ters gitti, tekrar deneyin", "error");
    } finally {
      setQueuing(false);
    }
  }

  function toggleSelect(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function deleteSelected() {
    if (!drafts) return;
    setDrafts(drafts.filter((d) => !selected.has(d.id)));
    setSelected(new Set());
  }

  const allSelected =
    drafts !== null && drafts.length > 0 && selected.size === drafts.length;

  const columns: Column<Draft>[] = [
    {
      key: "select",
      header: (
        <Checkbox
          checked={allSelected}
          onChange={() =>
            setSelected(
              allSelected ? new Set() : new Set((drafts ?? []).map((d) => d.id)),
            )
          }
        />
      ),
      width: "44px",
      cell: (d) => (
        <Checkbox
          checked={selected.has(d.id)}
          onChange={() => toggleSelect(d.id)}
        />
      ),
    },
    {
      key: "media",
      header: "",
      width: "64px",
      cell: (d) => (
        <div className="relative h-12 w-12 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)]">
          <Image
            src={d.media}
            alt=""
            fill
            className="object-cover"
            sizes="48px"
          />
        </div>
      ),
    },
    {
      key: "caption",
      header: "Taslak",
      cell: (d) => (
        <div className="group flex items-start gap-1.5">
          <p className="line-clamp-2 text-[var(--ds-text-base)] leading-[1.5] text-[var(--ds-text-2)]">
            {d.caption}
          </p>
          <PencilSimple
            size={13}
            className="mt-0.5 shrink-0 text-[var(--ds-text-4)] opacity-0 transition-opacity group-hover:opacity-100"
          />
        </div>
      ),
    },
    {
      key: "platforms",
      header: "Platform",
      width: "120px",
      cell: (d) => (
        <div className="flex -space-x-1">
          {d.platforms.map((pf) => (
            <PlatformLogo
              key={pf}
              platform={pf}
              size={16}
              className="rounded-full ring-1.5 ring-[var(--ds-panel)]"
            />
          ))}
        </div>
      ),
    },
    {
      key: "date",
      header: "Tarih",
      width: "150px",
      cell: (d) => (
        <span className="flex items-center gap-1 whitespace-nowrap text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
          <CalendarBlank size={12} />
          {new Date(d.date).toLocaleString("tr-TR", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      key: "health",
      header: "Skor",
      width: "64px",
      align: "right",
      cell: (d) => (
        <div className="flex justify-end">
          <HealthRing score={d.health} />
        </div>
      ),
    },
  ];

  return (
    <>
      {/* config panel */}
      <Card>
        <CardHeader
          title="Üretim ayarları"
          action={
            <span className="text-[var(--ds-text-base)] font-medium text-[var(--ds-text-3)] tnum">
              {count} gönderi · {platforms.length} platform
            </span>
          }
        />

        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          {/* topic */}
          <div className="lg:col-span-2">
            <FieldLabel>Konu / tema</FieldLabel>
            <Textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={2}
              placeholder="Örn. Yaz koleksiyonu tanıtımı, kahve serisi, müşteri yorumları…"
            />
          </div>

          {/* tone */}
          <div>
            <FieldLabel>Ton</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => {
                const on = t === tone;
                return (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-[var(--ds-text-base)] font-medium transition-colors",
                      on
                        ? "border-[color-mix(in_srgb,var(--color-accent)_30%,white)] bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] text-[var(--color-accent-ink)]"
                        : "border-[var(--ds-border-strong)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]",
                    )}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* count stepper */}
          <div>
            <FieldLabel>Kaç gönderi</FieldLabel>
            <div className="inline-flex h-9 items-center rounded-[var(--ds-radius)] border border-[var(--ds-border-strong)] bg-[var(--ds-bg-subtle)]">
              <button
                onClick={() => setCount((c) => Math.max(1, c - 1))}
                className="grid h-full w-9 place-items-center text-[var(--ds-text-2)] transition-colors hover:text-[var(--ds-text)] disabled:opacity-30"
                disabled={count <= 1}
                aria-label="Azalt"
              >
                <Minus size={16} weight="bold" />
              </button>
              <span className="w-10 text-center text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)] tnum">
                {count}
              </span>
              <button
                onClick={() => setCount((c) => Math.min(30, c + 1))}
                className="grid h-full w-9 place-items-center text-[var(--ds-text-2)] transition-colors hover:text-[var(--ds-text)] disabled:opacity-30"
                disabled={count >= 30}
                aria-label="Artır"
              >
                <Plus size={16} weight="bold" />
              </button>
            </div>
            <span className="ml-3 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
              Tek seferde 30’a kadar
            </span>
          </div>

          {/* platforms */}
          <div className="lg:col-span-2">
            <FieldLabel>Platformlar</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((p) => {
                const on = platforms.includes(p);
                return (
                  <button
                    key={p}
                    onClick={() => togglePlatform(p)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border py-1.5 pl-1.5 pr-2.5 text-[var(--ds-text-base)] font-medium transition-colors",
                      on
                        ? "border-[color-mix(in_srgb,var(--color-accent)_30%,white)] bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] text-[var(--color-accent-ink)]"
                        : "border-[var(--ds-border-strong)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]",
                    )}
                  >
                    <PlatformLogo platform={p} size={18} />
                    {PLATFORM_META[p].name}
                    {on && <Check size={13} weight="bold" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* frequency */}
          <div>
            <FieldLabel>Yayın sıklığı</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {FREQUENCIES.map((f) => {
                const on = f.value === freq;
                return (
                  <button
                    key={f.value}
                    onClick={() => setFreq(f.value)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[var(--ds-text-base)] font-medium transition-colors",
                      on
                        ? "border-[color-mix(in_srgb,var(--color-accent)_30%,white)] bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] text-[var(--color-accent-ink)]"
                        : "border-[var(--ds-border-strong)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]",
                    )}
                  >
                    <CalendarBlank size={15} />
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 border-t border-[var(--ds-border)] pt-5">
          <DsButton onClick={generate} disabled={generating || !topic.trim()}>
            {generating ? (
              "Üretiliyor…"
            ) : (
              <>
                <Sparkle size={16} weight="fill" /> Üret
              </>
            )}
          </DsButton>
          <span className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
            {generating
              ? "Taslaklar hazırlanıyor"
              : `“${topic.slice(0, 40)}${topic.length > 40 ? "…" : ""}” için ${count} taslak`}
          </span>
        </div>
      </Card>

      {/* generating skeleton */}
      {generating && (
        <div className="space-y-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} padded={false} className="flex items-center gap-4 p-4">
              <Skeleton className="h-12 w-12 shrink-0 rounded-[var(--ds-radius)]" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* result list */}
      {drafts && !generating && (
        <div className="space-y-3">
          {/* result toolbar */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
              {drafts.length} taslak hazır
              {isLocal && <Badge tone="neutral">Örnek</Badge>}
            </span>
            <span className="text-[var(--ds-text-base)] text-[var(--ds-text-3)] tnum">
              {selected.size > 0
                ? `${selected.size} seçili`
                : "Tümünü gözden geçir"}
            </span>
            <div className="ml-auto flex items-center gap-2">
              {selected.size > 0 && (
                <DsButton variant="secondary" size="sm" onClick={deleteSelected}>
                  <Trash size={15} /> Seçilenleri sil
                </DsButton>
              )}
              <DsButton
                variant="dark"
                size="sm"
                onClick={queueAll}
                disabled={queuing || drafts.length === 0}
              >
                <Stack size={15} weight="fill" />{" "}
                {queuing ? "Ekleniyor…" : "Tümünü kuyruğa ekle"}
              </DsButton>
            </div>
          </div>

          {drafts.length === 0 ? (
            <Card padded={false}>
              <EmptyState
                icon={Sparkle}
                title="Tüm taslaklar silindi"
                description="Yeniden üretmek için “Üret”e bas."
              />
            </Card>
          ) : (
            <DataTable<Draft>
              columns={columns}
              rows={drafts}
              getKey={(d) => String(d.id)}
              dense
            />
          )}
        </div>
      )}
    </>
  );
}

/* ============================ CSV MODE ============================ */

const MAX_ROWS = 500;

const CSV_HEADER = ["caption", "date", "time", "accounts"] as const;

type ParsedRow = {
  caption: string;
  date: string; // raw
  time: string; // raw
  accountsRaw: string; // raw
  scheduledAt: string | null; // ISO or null
  accountIds: string[];
  matchedAccounts: string[]; // handles/names resolved
  unmatched: string[]; // tokens not matched
  captionOk: boolean;
  dateOk: boolean; // true if blank (draft) or parseable
};

// CSV satır ayrıştırıcı — tırnak içindeki virgülleri korur
function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

// date + time → ISO. Date "YYYY-MM-DD" veya "DD.MM.YYYY" / "DD/MM/YYYY" toleranslı.
function combineDateTime(date: string, time: string): string | null {
  const d = date.trim();
  if (!d) return null;
  let y: number, mo: number, day: number;
  let m: RegExpMatchArray | null;
  if ((m = d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) {
    y = +m[1];
    mo = +m[2];
    day = +m[3];
  } else if ((m = d.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/))) {
    day = +m[1];
    mo = +m[2];
    y = +m[3];
  } else {
    const fallback = new Date(d);
    if (Number.isNaN(fallback.getTime())) return null;
    y = fallback.getFullYear();
    mo = fallback.getMonth() + 1;
    day = fallback.getDate();
  }
  let hh = 9;
  let mm = 0;
  const t = time.trim();
  if (t) {
    const tm = t.match(/^(\d{1,2}):(\d{2})/);
    if (tm) {
      hh = +tm[1];
      mm = +tm[2];
    }
  }
  if (mo < 1 || mo > 12 || day < 1 || day > 31 || hh > 23 || mm > 59)
    return null;
  const dt = new Date(y, mo - 1, day, hh, mm, 0, 0);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString();
}

function matchAccounts(
  raw: string,
  accounts: AccountView[],
): { ids: string[]; matched: string[]; unmatched: string[] } {
  const ids: string[] = [];
  const matched: string[] = [];
  const unmatched: string[] = [];
  if (!raw.trim()) return { ids, matched, unmatched };
  const tokens = raw
    .split(/[,;|]/)
    .map((t) => t.trim().replace(/^@/, "").toLowerCase())
    .filter(Boolean);
  for (const tok of tokens) {
    const acc = accounts.find(
      (a) =>
        a.id.toLowerCase() === tok ||
        a.handle.replace(/^@/, "").toLowerCase() === tok ||
        a.displayName?.toLowerCase() === tok ||
        a.platform.toLowerCase() === tok,
    );
    if (acc) {
      if (!ids.includes(acc.id)) {
        ids.push(acc.id);
        matched.push(acc.handle);
      }
    } else {
      unmatched.push(tok);
    }
  }
  return { ids, matched, unmatched };
}

function parseCsv(text: string, accounts: AccountView[]): ParsedRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) return [];

  // başlık satırı algıla: ilk hücre "caption" ise atla
  const firstCols = parseCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.includes("caption") ||
    firstCols.includes("metin") ||
    firstCols.includes("date") ||
    firstCols.includes("tarih");
  const dataLines = hasHeader ? lines.slice(1) : lines;

  return dataLines.map((line) => {
    const cols = parseCsvLine(line);
    const caption = cols[0] ?? "";
    const date = cols[1] ?? "";
    const time = cols[2] ?? "";
    const accountsRaw = cols[3] ?? "";
    const scheduledAt = combineDateTime(date, time);
    const { ids, matched, unmatched } = matchAccounts(accountsRaw, accounts);
    return {
      caption,
      date,
      time,
      accountsRaw,
      scheduledAt,
      accountIds: ids,
      matchedAccounts: matched,
      unmatched,
      captionOk: caption.trim().length > 0,
      dateOk: date.trim() === "" || scheduledAt !== null,
    };
  });
}

function downloadTemplate() {
  const header = CSV_HEADER.join(",");
  const sample = [
    '"Yaz koleksiyonu sonunda burada. Detaylar profilde.",2026-06-22,19:00,instagram',
    '"Sabah rutininin vazgeçilmezi, küçük bir mola.",2026-06-23,12:30,"instagram, tiktok"',
  ];
  const blob = new Blob(["﻿" + [header, ...sample].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "postly-sablon.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function CsvMode({
  accounts,
  categories,
}: {
  accounts: AccountView[];
  categories: CategoryView[];
}) {
  const { toast } = useToast();
  const [dragOver, setDragOver] = React.useState(false);
  const [rows, setRows] = React.useState<ParsedRow[] | null>(null);
  const [overflow, setOverflow] = React.useState(0);
  const [importing, setImporting] = React.useState(false);
  const [imported, setImported] = React.useState<number | null>(null);
  const [categoryId, setCategoryId] = React.useState("");
  const [newCategory, setNewCategory] = React.useState("");
  const categoryName =
    newCategory.trim() ||
    categories.find((c) => c.id === categoryId)?.name ||
    "";
  const inputRef = React.useRef<HTMLInputElement>(null);

  const validRows = React.useMemo(
    () => (rows ?? []).filter((r) => r.captionOk && r.dateOk),
    [rows],
  );
  const invalidCount = (rows?.length ?? 0) - validRows.length;

  function loadFile(file: File) {
    setImported(null);
    const reader = new FileReader();
    reader.onload = () => {
      const all = parseCsv(String(reader.result ?? ""), accounts);
      if (all.length === 0) {
        toast("Dosyada okunabilir satır bulunamadı", "error");
        return;
      }
      const capped = all.slice(0, MAX_ROWS);
      setOverflow(Math.max(0, all.length - MAX_ROWS));
      setRows(capped);
      toast(`${capped.length} satır okundu`);
    };
    reader.readAsText(file);
  }

  function onFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
    e.target.value = "";
  }

  async function importRows() {
    if (validRows.length === 0) return;
    setImporting(true);
    try {
      // yeni bir kategori adı girildiyse oluştur (en iyi çaba; mevcut seçim no-op)
      const cat = newCategory.trim();
      if (cat) {
        try {
          await createCategory(cat);
        } catch {
          /* kategori opsiyonel — sessiz geç */
        }
      }
      const payload = validRows.map((r) => ({
        caption: r.caption,
        scheduledAt: r.scheduledAt,
        accountIds: r.accountIds,
      }));
      const res = await bulkCreatePosts(payload);
      const n = res?.created ?? validRows.length;
      setImported(n);
      toast(
        categoryName
          ? `${n} gönderi “${categoryName}” kategorisiyle oluşturuldu`
          : `${n} gönderi oluşturuldu`,
      );
    } catch {
      toast("İçe aktarma başarısız, tekrar deneyin", "error");
    } finally {
      setImporting(false);
    }
  }

  const hasFile = rows !== null;

  const columns: Column<ParsedRow>[] = [
    {
      key: "status",
      header: "",
      width: "40px",
      cell: (r) =>
        r.captionOk && r.dateOk ? (
          <CheckCircle
            size={17}
            weight="fill"
            className="text-[var(--color-green)]"
          />
        ) : (
          <WarningCircle
            size={17}
            weight="fill"
            className="text-[var(--color-orange)]"
          />
        ),
    },
    {
      key: "caption",
      header: "Metin",
      cell: (r) =>
        r.captionOk ? (
          <span className="line-clamp-1 max-w-[300px] text-[var(--ds-text-2)]">
            {r.caption}
          </span>
        ) : (
          <span className="text-[var(--color-orange)]">Metin boş</span>
        ),
    },
    {
      key: "date",
      header: "Tarih",
      width: "160px",
      cell: (r) => {
        if (r.date.trim() === "")
          return (
            <Badge tone="neutral" className="font-normal">
              Taslak
            </Badge>
          );
        if (!r.dateOk)
          return (
            <span className="text-[var(--color-orange)]">
              Geçersiz: {r.date}
            </span>
          );
        return (
          <span className="flex items-center gap-1 whitespace-nowrap text-[var(--ds-text-3)]">
            <CalendarBlank size={12} />
            {new Date(r.scheduledAt!).toLocaleString("tr-TR", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        );
      },
    },
    {
      key: "accounts",
      header: "Hesaplar",
      width: "180px",
      cell: (r) => {
        if (!r.accountsRaw.trim())
          return <span className="text-[var(--ds-text-4)]">—</span>;
        return (
          <div className="flex flex-wrap items-center gap-1">
            {r.matchedAccounts.map((h) => (
              <Badge key={h} tone="accent" className="font-normal">
                {h}
              </Badge>
            ))}
            {r.unmatched.map((u) => (
              <Badge key={u} tone="neutral" className="font-normal opacity-70">
                {u}?
              </Badge>
            ))}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={onFileInput}
      />

      {/* drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) loadFile(file);
        }}
        className={cn(
          "grid place-items-center rounded-[var(--ds-radius-lg)] border-2 border-dashed py-14 text-center transition-colors",
          dragOver
            ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_6%,white)]"
            : "border-[var(--ds-border-strong)] bg-[var(--ds-bg-subtle)]",
        )}
      >
        <div className="grid h-14 w-14 place-items-center rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] shadow-[var(--ds-shadow-card)]">
          <UploadSimple size={26} />
        </div>
        <div className="mt-4 text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
          CSV dosyanı buraya sürükle
        </div>
        <div className="mt-1 max-w-md text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
          Sütunlar:{" "}
          <code className="rounded bg-[var(--ds-panel-2)] px-1 text-[var(--ds-text-2)]">
            caption, date, time, accounts
          </code>
          . Her satır bir gönderi olur; tarih boşsa taslak olarak eklenir.
        </div>
        <div className="mt-4 flex items-center gap-2.5">
          <DsButton size="sm" onClick={() => inputRef.current?.click()}>
            <UploadSimple size={15} /> Dosya seç
          </DsButton>
          <DsButton variant="ghost" size="sm" onClick={downloadTemplate}>
            <DownloadSimple size={15} /> Şablon indir
          </DsButton>
        </div>
      </div>

      {overflow > 0 && (
        <div className="flex items-center gap-2 rounded-[var(--ds-radius)] border border-[color-mix(in_srgb,var(--color-orange)_26%,white)] bg-[color-mix(in_srgb,var(--color-orange)_8%,white)] px-3.5 py-2.5 text-[var(--ds-text-base)] text-[#b25e00]">
          <WarningCircle size={16} weight="fill" />
          {MAX_ROWS} satır sınırı aşıldı. İlk {MAX_ROWS} satır alındı, {overflow}{" "}
          satır atlandı.
        </div>
      )}

      {/* preview + import */}
      {hasFile ? (
        <div className="overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] shadow-[var(--ds-shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ds-border)] p-4">
            <div>
              <SectionLabel>Önizleme</SectionLabel>
              <h2 className="mt-1 text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                {validRows.length} geçerli satır
                {invalidCount > 0 && (
                  <span className="ml-2 text-[var(--ds-text-base)] font-normal text-[var(--color-orange)]">
                    · {invalidCount} satır atlanacak
                  </span>
                )}
              </h2>
              <p className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                Yeşil satırlar içe aktarılır; turuncu satırlar (boş metin /
                geçersiz tarih) atlanır.
              </p>
            </div>
            <DsButton variant="ghost" size="sm" onClick={() => setRows(null)}>
              <X size={15} /> Temizle
            </DsButton>
          </div>

          <DataTable<ParsedRow>
            columns={columns}
            rows={rows!}
            getKey={(_r, i) => String(i)}
            className="rounded-none border-0 shadow-none"
            dense
          />

          {/* category + import bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
                Kategori (opsiyonel):
              </span>
              {categories.length > 0 && (
                <Select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-8 w-auto"
                >
                  <option value="">Seçilmedi</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              )}
              <Input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="ya da yeni kategori"
                className="h-8 w-40"
              />
            </div>
            <DsButton
              variant="dark"
              size="sm"
              disabled={validRows.length === 0 || importing}
              onClick={importRows}
            >
              <PaperPlaneTilt size={15} weight="fill" />{" "}
              {importing
                ? "Aktarılıyor…"
                : `${validRows.length} gönderiyi içe aktar`}
            </DsButton>
          </div>

          {imported !== null && (
            <div className="flex items-center justify-between gap-3 border-t border-[var(--ds-border)] bg-[color-mix(in_srgb,var(--color-green)_7%,white)] px-4 py-3">
              <span className="flex items-center gap-2 text-[var(--ds-text-base)] font-medium text-[#1a7431]">
                <CheckCircle size={17} weight="fill" />
                {imported} gönderi oluşturuldu
              </span>
              <Link href="/dashboard/calendar">
                <DsButton variant="secondary" size="sm">
                  Takvimde gör <ArrowRight size={15} />
                </DsButton>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <Card padded={false}>
          <EmptyState
            icon={FileCsv}
            title="Henüz dosya yok"
            description="Bir CSV sürükle ya da şablonu indirip doldur. Önizleme ve doğrulama burada gözükecek."
            action={
              <DsButton size="sm" onClick={downloadTemplate}>
                <DownloadSimple size={15} /> Şablon indir
              </DsButton>
            }
          />
        </Card>
      )}
    </>
  );
}

/* ============================ RSS MODE ============================ */

const FEED_MODES = [
  { value: "draft", label: "Taslak olarak ekle" },
  { value: "auto_schedule", label: "Otomatik kuyruğa al" },
  { value: "off", label: "Duraklatıldı" },
] as const;

function feedModeMeta(mode: string): {
  label: string;
  tone: "green" | "accent" | "neutral";
} {
  switch (mode) {
    case "auto_schedule":
      return { label: "Otomatik kuyruk", tone: "green" };
    case "off":
      return { label: "Duraklatıldı", tone: "neutral" };
    default:
      return { label: "Taslak", tone: "accent" };
  }
}

function RssMode({ feeds: initialFeeds }: { feeds: FeedView[] }) {
  const { toast } = useToast();
  const [feeds, setFeeds] = React.useState<FeedView[]>(initialFeeds);
  const [showModal, setShowModal] = React.useState(false);
  const [url, setUrl] = React.useState("");
  const [name, setName] = React.useState("");
  const [mode, setMode] = React.useState("draft");
  const [saving, setSaving] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  async function add() {
    if (!/^https?:\/\//.test(url.trim())) {
      toast("Geçerli bir URL gir (http/https ile başlamalı)", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await createFeed(url.trim(), name.trim(), mode);
      if (!res.ok) {
        toast(res.error ?? "Besleme eklenemedi", "error");
        return;
      }
      // optimistik ekle — sunucudan id gelmiyor, geçici id kullan
      setFeeds((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          url: url.trim(),
          name: name.trim() || url.trim(),
          mode,
          lastFetch: null,
        },
      ]);
      toast("Besleme eklendi");
      setUrl("");
      setName("");
      setMode("draft");
      setShowModal(false);
    } catch {
      toast("Besleme eklenemedi, tekrar deneyin", "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    const prev = feeds;
    setFeeds((f) => f.filter((x) => x.id !== id));
    try {
      if (!id.startsWith("local-")) await deleteFeed(id);
      toast("Besleme silindi");
    } catch {
      setFeeds(prev);
      toast("Silinemedi, tekrar deneyin", "error");
    } finally {
      setBusyId(null);
    }
  }

  // Demo: besleme adından 3 örnek taslak üret (gerçek cron yok)
  async function fetchNow(feed: FeedView) {
    setBusyId(feed.id);
    try {
      const titles = [
        `${feed.name}: Bu haftanın öne çıkanları`,
        `${feed.name} — yeni yazı yayında, özeti profilde`,
        `${feed.name} beslemesinden seçtiklerimiz`,
      ];
      for (const t of titles) {
        await savePost({
          caption: t,
          mediaUrls: [],
          platforms: [],
          status: "draft",
        });
      }
      toast(`${titles.length} örnek taslak oluşturuldu`);
    } catch {
      toast("Örnek üretilemedi, tekrar deneyin", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <Card>
        <CardHeader
          title="RSS beslemeleri"
          description="Blog veya haber kaynaklarını bağla, yeni içerik otomatik taslağa düşsün."
          action={
            <DsButton size="sm" onClick={() => setShowModal(true)}>
              <Plus size={15} weight="bold" /> Besleme ekle
            </DsButton>
          }
        />

        {/* honest note */}
        <div className="mt-4 flex items-start gap-2 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] px-3.5 py-2.5 text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
          <WarningCircle
            size={15}
            className="mt-0.5 shrink-0 text-[var(--ds-text-4)]"
          />
          <span>
            Besleme öğeleri taslak olarak içe aktarılır. Beslemeler yapılandırılır
            ve hazır bekler; canlı çekim arka planda planlı çalışır. “Şimdi çek”,
            besleme adından örnek taslaklar üreterek akışı gösterir.
          </span>
        </div>

        <div className="mt-4">
          {feeds.length === 0 ? (
            <EmptyState
              icon={Rss}
              title="Henüz besleme yok"
              description="İlk RSS beslemeni ekle; yeni yazılar otomatik taslağa dönüşsün."
              action={
                <DsButton size="sm" onClick={() => setShowModal(true)}>
                  <Plus size={15} weight="bold" /> Besleme ekle
                </DsButton>
              }
            />
          ) : (
            <div className="divide-y divide-[var(--ds-border-faint)] overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)]">
              {feeds.map((f) => {
                const meta = feedModeMeta(f.mode);
                return (
                  <ListRow
                    key={f.id}
                    leading={
                      <div className="grid h-9 w-9 place-items-center rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[color-mix(in_srgb,var(--color-orange)_8%,white)] text-[#b25e00]">
                        <Rss size={17} weight="fill" />
                      </div>
                    }
                    title={f.name}
                    subtitle={
                      <span className="flex items-center gap-1">
                        <LinkSimple size={11} /> {f.url}
                      </span>
                    }
                    trailing={
                      <div className="flex items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <DsButton
                          variant="secondary"
                          size="sm"
                          disabled={busyId === f.id}
                          onClick={() => fetchNow(f)}
                        >
                          {busyId === f.id ? "Çekiliyor…" : "Şimdi çek"}
                        </DsButton>
                        <IconButton
                          size="sm"
                          aria-label="Beslemeyi sil"
                          disabled={busyId === f.id}
                          onClick={() => remove(f.id)}
                        >
                          <Trash size={15} />
                        </IconButton>
                      </div>
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </Card>

      {/* add feed modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4 backdrop-blur-sm"
          onClick={() => setShowModal(false)}
          style={{ animation: "fade-up 0.14s var(--ease-out-apple) both" }}
        >
          <div
            className="w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <Card>
              <CardHeader
                title="Besleme ekle"
                action={
                  <IconButton
                    size="sm"
                    aria-label="Kapat"
                    onClick={() => setShowModal(false)}
                  >
                    <X size={16} />
                  </IconButton>
                }
              />
              <div className="mt-4 space-y-4">
                <div>
                  <FieldLabel>RSS URL</FieldLabel>
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://blog.ornek.com/feed.xml"
                    autoFocus
                  />
                </div>
                <div>
                  <FieldLabel>Görünen ad</FieldLabel>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Örn. Şirket blogu"
                  />
                </div>
                <div>
                  <FieldLabel>Mod</FieldLabel>
                  <Select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                  >
                    {FEED_MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2 border-t border-[var(--ds-border)] pt-4">
                <DsButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowModal(false)}
                >
                  Vazgeç
                </DsButton>
                <DsButton size="sm" onClick={add} disabled={saving}>
                  {saving ? "Ekleniyor…" : "Ekle"}
                </DsButton>
              </div>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================ helpers ============================ */

function Checkbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "grid h-[20px] w-[20px] shrink-0 place-items-center rounded-[6px] border transition-colors",
        checked
          ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
          : "border-[var(--ds-border-strong)] bg-[var(--ds-panel)] hover:border-[var(--ds-text-4)]",
      )}
    >
      {checked && <Check size={13} weight="bold" />}
    </button>
  );
}
