"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Sparkle,
  MagicWand,
  Smiley,
  Hash,
  Heart,
  ChatCircle,
  PaperPlaneTilt,
  BookmarkSimple,
  DotsThree,
  Check,
  Plus,
  CalendarBlank,
  Clock,
  CheckCircle,
  CircleNotch,
  LinkSimple,
} from "@phosphor-icons/react";
import { Topbar } from "@/components/dashboard/topbar";
import { HealthRing, SectionTitle } from "@/components/dashboard/primitives";
import {
  PlatformLogo,
  PLATFORM_META,
  type PlatformKey,
} from "@/components/brand/platform-logos";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { savePost, publishPost } from "@/lib/actions/posts";
import type { PostView, HashtagGroupView, SnippetView } from "@/lib/queries";
import { computeHealth } from "@/lib/health";
import { Popover, PopoverItem, PopoverLabel } from "@/components/ds/popover";

interface AccountView {
  id: string;
  platform: string;
  handle: string;
  followers: number;
}

// Composer emoji seti — kategorize, harici kütüphane yok.
const EMOJI_GROUPS: { label: string; emojis: string[] }[] = [
  { label: "Yüz", emojis: ["😊", "😍", "🤩", "😎", "🥳", "😉", "😅", "😄", "🙂", "😌", "🤔", "😴"] },
  { label: "El", emojis: ["👍", "🙌", "👏", "🤝", "✌️", "🤙", "👇", "👉", "💪", "🙏", "✍️", "👌"] },
  { label: "Kalp", emojis: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🤍", "💖", "💯", "✨", "🔥", "⭐"] },
  { label: "Nesne", emojis: ["🎉", "🎁", "📣", "🛍️", "💡", "📌", "🚀", "📍", "🔗", "📅", "☕", "🌿"] },
];

const MEDIA_POOL = [
  "/gen/content-fashion.png",
  "/gen/content-coffee.png",
  "/gen/content-desk.png",
  "/gen/content-product.png",
  "/gen/content-travel.png",
  "/gen/content-food.png",
];

export function ComposerView({
  accounts,
  campaigns,
  existing,
  brandHandle,
  dateParam,
  hashtagGroups = [],
  snippets = [],
}: {
  accounts: AccountView[];
  campaigns: { id: string; name: string }[];
  existing: PostView | null;
  brandHandle: string;
  dateParam?: string | null;
  hashtagGroups?: HashtagGroupView[];
  snippets?: SnippetView[];
}) {
  const router = useRouter();
  const captionRef = React.useRef<HTMLTextAreaElement>(null);

  /** Ana metne, imlecin olduğu yere (yoksa sona) metin ekler. */
  function insertIntoCaption(snippet: string) {
    const el = captionRef.current;
    setCaption((prev) => {
      if (!el) return prev ? `${prev} ${snippet}` : snippet;
      const start = el.selectionStart ?? prev.length;
      const end = el.selectionEnd ?? prev.length;
      const before = prev.slice(0, start);
      const after = prev.slice(end);
      const needsSpace = before && !before.endsWith(" ") && !before.endsWith("\n");
      const next = `${before}${needsSpace ? " " : ""}${snippet}${after}`;
      // imleci eklenenin sonuna taşı
      requestAnimationFrame(() => {
        const pos = before.length + (needsSpace ? 1 : 0) + snippet.length;
        el.focus();
        el.setSelectionRange(pos, pos);
      });
      return next;
    });
  }

  // mevcut gönderiyi düzenliyorsak ona göre başlat
  const initialAccountIds = existing
    ? accounts.filter((a) => existing.platforms.includes(a.platform)).map((a) => a.id)
    : accounts.slice(0, 5).map((a) => a.id);

  const [caption, setCaption] = React.useState(existing?.caption ?? "");
  const [selectedIds, setSelectedIds] = React.useState<string[]>(initialAccountIds);
  const [media, setMedia] = React.useState<string[]>(existing?.mediaUrls ?? []);
  const [overrides, setOverrides] = React.useState<Record<string, string>>(
    (existing?.overrides as Record<string, string>) ?? {},
  );
  const [campaignId, setCampaignId] = React.useState<string | null>(existing?.campaignId ?? null);

  const selectedAccounts = accounts.filter((a) => selectedIds.includes(a.id));
  const [activeId, setActiveId] = React.useState<string>(initialAccountIds[0] ?? accounts[0]?.id ?? "");
  const activeAccount = accounts.find((a) => a.id === activeId) ?? selectedAccounts[0];
  const activePlatform = (activeAccount?.platform ?? "instagram") as PlatformKey;

  const initialDate = existing?.scheduledAt
    ? existing.scheduledAt.slice(0, 10)
    : dateParam ?? "2026-06-19";
  const initialTime = existing?.scheduledAt
    ? existing.scheduledAt.slice(11, 16)
    : "19:00";
  const [date, setDate] = React.useState(initialDate);
  const [time, setTime] = React.useState(initialTime);

  const [aiBusy, setAiBusy] = React.useState(false);
  const [saving, setSaving] = React.useState<null | "draft" | "schedule" | "publish">(null);
  const [toast, setToast] = React.useState<string | null>(null);

  // Stüdyo araçlarından gelen taslağı (sessionStorage) bir kez oku ve temizle.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem("postly:draft");
      if (!raw) return;
      window.sessionStorage.removeItem("postly:draft");
      const draft = JSON.parse(raw) as {
        caption?: string;
        platform?: string;
        mediaUrl?: string;
      };
      if (draft.caption) setCaption(draft.caption);
      if (draft.mediaUrl) {
        setMedia((m) => (m.includes(draft.mediaUrl!) ? m : [...m, draft.mediaUrl!]));
      }
      if (draft.platform) {
        const match = accounts.find((a) => a.platform === draft.platform);
        if (match) {
          setSelectedIds((prev) => (prev.includes(match.id) ? prev : [...prev, match.id]));
          setActiveId(match.id);
        }
      }
      setToast("Stüdyodan taslak yüklendi");
    } catch {
      // bozuk veri — sessizce yok say
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleAccount(id: string) {
    setSelectedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (!next.includes(activeId) && next.length) setActiveId(next[0]);
      return next;
    });
  }

  const activeCaption = overrides[activePlatform] ?? caption;
  const health = computeHealth(activeCaption, media.length, selectedAccounts.length, time);

  // Seçili platformlar arasındaki en sıkı karakter limiti — ana metne ipucu.
  const limited = selectedAccounts
    .map((a) => ({ p: a.platform as PlatformKey, limit: LIMITS[a.platform as PlatformKey] }))
    .filter((x): x is { p: PlatformKey; limit: number } => typeof x.limit === "number")
    .sort((a, b) => a.limit - b.limit);
  const tightestLimit = limited[0]?.limit ?? null;
  const tightestLabel = limited[0] ? PLATFORM_META[limited[0].p]?.name ?? limited[0].p : "";

  async function handleAiWrite() {
    if (!caption.trim() && selectedAccounts.length === 0) {
      setToast("Önce bir konu yaz veya platform seç.");
      return;
    }
    setAiBusy(true);
    try {
      const res = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: caption || "yeni gönderi",
          platforms: selectedAccounts.map((a) => a.platform),
          tone: "marka sesine uygun",
        }),
      });
      const data = await res.json();
      if (data.captions?.length) {
        // ilkini ana metin yap, her platforma kendi varyasyonunu override olarak koy
        const next: Record<string, string> = {};
        for (const c of data.captions) next[c.platform] = c.text;
        setCaption(data.captions[0].text);
        setOverrides((o) => ({ ...o, ...next }));
        setToast(data.source === "ai" ? "AI metinleri hazır ✨" : "Taslak metin hazır");
      }
    } catch {
      setToast("Üretim başarısız oldu.");
    } finally {
      setAiBusy(false);
    }
  }

  function addMedia() {
    const next = MEDIA_POOL[media.length % MEDIA_POOL.length];
    setMedia((m) => [...m, next]);
  }

  async function doSave(status: "draft" | "scheduled" | "needs_approval") {
    if (selectedIds.length === 0) {
      setToast("En az bir platform seç.");
      return;
    }
    setSaving(status === "draft" ? "draft" : "schedule");
    const res = await savePost({
      id: existing?.id,
      caption,
      mediaUrls: media,
      platforms: selectedIds,
      status,
      scheduledAt: status === "draft" ? null : `${date}T${time}:00`,
      campaignId,
      overrides,
    });
    setSaving(null);
    if (res.ok) {
      setToast(status === "draft" ? "Taslak kaydedildi" : "Gönderi planlandı 🎉");
      setTimeout(() => router.push("/dashboard/calendar"), 700);
    }
  }

  async function doPublishNow() {
    if (selectedIds.length === 0) {
      setToast("En az bir platform seç.");
      return;
    }
    setSaving("publish");
    // önce kaydet (scheduled), sonra hemen yayınla
    const saved = await savePost({
      id: existing?.id,
      caption,
      mediaUrls: media,
      platforms: selectedIds,
      status: "scheduled",
      scheduledAt: `${date}T${time}:00`,
      campaignId,
      overrides,
    });
    if (saved.ok) {
      const pub = await publishPost(saved.postId);
      setSaving(null);
      setToast(pub.ok ? "Yayınlandı! ✅" : "Bazı platformlarda hata oldu.");
      setTimeout(() => router.push("/dashboard"), 900);
    } else {
      setSaving(null);
    }
  }

  return (
    <>
      <Topbar
        title={existing ? "Gönderiyi düzenle" : "Gönderi oluştur"}
        subtitle="Tek seferde tüm platformlara yayınla"
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-[14px] font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="mx-auto grid w-full max-w-6xl gap-6 p-6 lg:grid-cols-[1fr_380px]">
        {/* LEFT */}
        <div className="space-y-6">
          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--color-ink)] text-[13px] font-bold text-white">
                {brandHandle[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-[var(--color-ink)]">{brandHandle}</div>
                <div className="text-[12px] text-[var(--color-ink-4)]">Tüm seçili hesaplar için ana metin</div>
              </div>
            </div>

            <textarea
              ref={captionRef}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={5}
              placeholder="Bir konu yaz, sonra 'AI ile yaz'a bas — ya da doğrudan içeriğini gir…"
              className="w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-3.5 text-[15px] leading-relaxed text-[var(--color-ink)] outline-none transition-shadow placeholder:text-[var(--color-ink-4)] focus:border-[var(--color-line)] focus:bg-white focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-accent)_12%,transparent)]"
            />

            <div className="mt-2 flex items-center justify-between text-[12px] text-[var(--color-ink-4)]">
              <span className={cn(tightestLimit && caption.length > tightestLimit && "font-semibold text-[var(--color-red)]")}>
                {caption.length} karakter
                {tightestLimit && (
                  <span className="text-[var(--color-ink-4)]">
                    {" "}
                    · en sıkı limit {tightestLabel} {tightestLimit}
                    {caption.length > tightestLimit && " — aşıldı"}
                  </span>
                )}
              </span>
              <span>Önerilen: 125–150</span>
            </div>

            {/* media strip */}
            <div className="mt-4 flex flex-wrap gap-2.5">
              {media.map((src, i) => (
                <div key={i} className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border border-[var(--color-line-2)]">
                  <Image src={src} alt="" fill className="object-cover" sizes="80px" />
                  <button
                    onClick={() => setMedia((m) => m.filter((_, idx) => idx !== i))}
                    className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={addMedia}
                className="grid h-20 w-20 shrink-0 place-items-center rounded-[12px] border border-dashed border-[var(--color-line)] text-[var(--color-ink-4)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                <Plus size={22} />
              </button>
            </div>

            {/* toolbar */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={handleAiWrite}
                disabled={aiBusy}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[color-mix(in_srgb,var(--color-accent)_30%,white)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] px-3 py-2 text-[13px] font-medium text-[var(--color-accent-ink)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent)_14%,white)] disabled:opacity-50"
              >
                {aiBusy ? <CircleNotch size={16} className="animate-spin" /> : <Sparkle size={16} weight="fill" />}
                AI ile yaz
              </button>
              <ToolbarLink icon={MagicWand} label="Görsel üret" href="/dashboard/studio/image" />

              {/* Hashtag grupları */}
              <Popover
                trigger={({ toggle }) => (
                  <ToolbarButton icon={Hash} label="# Grup" onClick={toggle} title="Hashtag grubu ekle" />
                )}
                panelClassName="w-[260px]"
              >
                {({ close }) => (
                  <>
                    <PopoverLabel>Hashtag grupları</PopoverLabel>
                    {hashtagGroups.length === 0 ? (
                      <div className="px-2.5 py-2 text-[13px] text-[var(--color-ink-4)]">
                        Henüz grup yok.
                      </div>
                    ) : (
                      hashtagGroups.map((g) => (
                        <PopoverItem
                          key={g.id}
                          onClick={() => {
                            insertIntoCaption(g.tags.join(" "));
                            close();
                          }}
                        >
                          <span className="font-medium text-[var(--color-ink)]">{g.name}</span>
                          <span className="ml-auto truncate text-[12px] text-[var(--color-ink-4)]">
                            {g.tags.length} etiket
                          </span>
                        </PopoverItem>
                      ))
                    )}
                  </>
                )}
              </Popover>

              {/* Snippet'ler */}
              <Popover
                trigger={({ toggle }) => (
                  <ToolbarButton icon={BookmarkSimple} label="Snippet" onClick={toggle} title="Hazır metin ekle" />
                )}
                panelClassName="w-[280px]"
              >
                {({ close }) => (
                  <>
                    <PopoverLabel>Snippet'ler</PopoverLabel>
                    {snippets.length === 0 ? (
                      <div className="px-2.5 py-2 text-[13px] text-[var(--color-ink-4)]">
                        Henüz snippet yok.
                      </div>
                    ) : (
                      snippets.map((s) => (
                        <PopoverItem
                          key={s.id}
                          onClick={() => {
                            insertIntoCaption(s.text);
                            close();
                          }}
                          className="flex-col items-start gap-0.5"
                        >
                          <span className="font-medium text-[var(--color-ink)]">{s.title}</span>
                          <span className="line-clamp-1 text-[12px] text-[var(--color-ink-4)]">{s.text}</span>
                        </PopoverItem>
                      ))
                    )}
                  </>
                )}
              </Popover>

              {/* Emoji seçici */}
              <Popover
                trigger={({ toggle }) => (
                  <ToolbarButton icon={Smiley} label="Emoji" onClick={toggle} title="Emoji ekle" />
                )}
                panelClassName="w-[280px] p-2"
              >
                {() => (
                  <div className="max-h-[300px] overflow-y-auto scroll-clean">
                    {EMOJI_GROUPS.map((group) => (
                      <div key={group.label} className="mb-1.5 last:mb-0">
                        <div className="ds-eyebrow px-1 pb-1">{group.label}</div>
                        <div className="grid grid-cols-6 gap-0.5">
                          {group.emojis.map((e) => (
                            <button
                              key={e}
                              type="button"
                              onClick={() => insertIntoCaption(e)}
                              className="grid h-8 w-8 place-items-center rounded-[8px] text-[18px] transition-colors hover:bg-[var(--color-fill)]"
                            >
                              {e}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Popover>

              {/* UTM + link kısaltıcı */}
              <Popover
                trigger={({ toggle }) => (
                  <ToolbarButton icon={LinkSimple} label="UTM" onClick={toggle} title="UTM'li link ekle" />
                )}
                panelClassName="w-[320px] p-3"
              >
                {({ close }) => (
                  <UtmBuilder
                    onInsert={(link) => {
                      insertIntoCaption(link);
                      close();
                    }}
                  />
                )}
              </Popover>
            </div>
          </div>

          {/* Platform customization */}
          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
            <SectionTitle
              title="Platform özelleştirme"
              action={<span className="text-[13px] font-medium text-[var(--color-ink-4)]">{selectedAccounts.length} platform</span>}
            />
            <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {selectedAccounts.map((a) => {
                const active = a.id === activeId;
                const p = a.platform as PlatformKey;
                return (
                  <button
                    key={a.id}
                    onClick={() => setActiveId(a.id)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                        : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-2)] hover:bg-[var(--color-fill)]",
                    )}
                  >
                    <PlatformLogo platform={p} size={16} />
                    {PLATFORM_META[p]?.name ?? a.platform}
                  </button>
                );
              })}
              {selectedAccounts.length === 0 && (
                <span className="px-1 py-2 text-[13px] text-[var(--color-ink-4)]">Sağdan en az bir platform seç.</span>
              )}
            </div>

            {selectedAccounts.length > 0 && activeAccount && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-2)]">
                    {PLATFORM_META[activePlatform]?.name ?? activeAccount.platform} için metin
                  </label>
                  <textarea
                    value={activeCaption}
                    onChange={(e) => setOverrides((o) => ({ ...o, [activePlatform]: e.target.value }))}
                    rows={3}
                    placeholder="Ana metni kullanmak için boş bırak"
                    className="w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-3 text-[14px] leading-relaxed text-[var(--color-ink)] outline-none transition-shadow placeholder:text-[var(--color-ink-4)] focus:border-[var(--color-line)] focus:bg-white"
                  />
                  {/* karakter limiti uyarısı — platforma göre */}
                  <CharLimit platform={activePlatform} text={activeCaption} />
                  {overrides[activePlatform] !== undefined && (
                    <button
                      onClick={() =>
                        setOverrides((o) => {
                          const next = { ...o };
                          delete next[activePlatform];
                          return next;
                        })
                      }
                      className="mt-1.5 text-[12px] font-medium text-[var(--color-accent-ink)]"
                    >
                      Ana metne sıfırla
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-5 lg:sticky lg:top-[88px] lg:self-start">
          {/* per-platform preview */}
          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-4">
            <SectionTitle title="Önizleme" action={
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
                <PlatformLogo platform={activePlatform} size={14} />
                {PLATFORM_META[activePlatform]?.name}
              </span>
            } />
            <PlatformPreview
              platform={activePlatform}
              handle={activeAccount?.handle ?? brandHandle}
              caption={activeCaption}
              media={media}
              followers={activeAccount?.followers ?? 0}
            />
          </div>

          {/* health score — gerçek hesaplama */}
          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
            <div className="flex items-center gap-4">
              <HealthRing score={health.score} size={56} />
              <div className="min-w-0">
                <div className="text-[15px] font-bold text-[var(--color-ink)]">İçerik Sağlık Skoru</div>
                <div className="text-[12.5px] text-[var(--color-ink-4)]">{health.summary}</div>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {health.checks.map((c) => (
                <ChecklistRow key={c.label} label={c.label} value={c.value} tone={c.tone} />
              ))}
            </div>
          </div>

          {/* platform selector */}
          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
            <SectionTitle title="Hesaplar" />
            <div className="flex flex-wrap gap-2">
              {accounts.map((a) => {
                const on = selectedIds.includes(a.id);
                const p = a.platform as PlatformKey;
                return (
                  <button
                    key={a.id}
                    onClick={() => toggleAccount(a.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border py-1.5 pl-1.5 pr-2.5 text-[13px] font-medium transition-colors",
                      on
                        ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] text-[var(--color-accent-ink)]"
                        : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-3)] hover:bg-[var(--color-fill)]",
                    )}
                  >
                    <PlatformLogo platform={p} size={18} />
                    {PLATFORM_META[p]?.name ?? a.platform}
                    {on && <Check size={13} weight="bold" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* campaign */}
          {campaigns.length > 0 && (
            <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
              <SectionTitle title="Kampanya" />
              <select
                value={campaignId ?? ""}
                onChange={(e) => setCampaignId(e.target.value || null)}
                className="w-full rounded-[10px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-3 py-2.5 text-[14px] text-[var(--color-ink)] outline-none focus:border-[var(--color-line)] focus:bg-white"
              >
                <option value="">Kampanya yok</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* schedule + actions */}
          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
            <SectionTitle title="Zamanlama" />
            <div className="flex gap-2.5">
              <div className="flex h-11 flex-1 items-center gap-2 rounded-[12px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-3">
                <CalendarBlank size={17} className="text-[var(--color-ink-4)]" />
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-transparent text-[14px] text-[var(--color-ink)] outline-none" />
              </div>
              <div className="flex h-11 w-[120px] items-center gap-2 rounded-[12px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-3">
                <Clock size={17} className="text-[var(--color-ink-4)]" />
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full bg-transparent text-[14px] text-[var(--color-ink)] outline-none" />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Button variant="secondary" onClick={() => doSave("draft")} disabled={!!saving}>
                {saving === "draft" ? "…" : "Taslağa kaydet"}
              </Button>
              <Button variant="dark" onClick={() => doSave("scheduled")} disabled={!!saving}>
                {saving === "schedule" ? <CircleNotch size={16} className="animate-spin" /> : <PaperPlaneTilt size={16} weight="fill" />}
                Planla
              </Button>
            </div>
            <button
              onClick={doPublishNow}
              disabled={!!saving}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-accent)] py-2.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving === "publish" ? <CircleNotch size={16} className="animate-spin" /> : <PaperPlaneTilt size={16} weight="fill" />}
              Şimdi yayınla
            </button>
            <button
              onClick={() => doSave("needs_approval")}
              disabled={!!saving}
              className="mt-2 w-full text-center text-[12.5px] font-medium text-[var(--color-ink-4)] hover:text-[var(--color-ink-2)]"
            >
              Önce onaya gönder
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- preview per platform ---------- */
function PlatformPreview({
  platform,
  handle,
  caption,
  media,
  followers,
}: {
  platform: PlatformKey;
  handle: string;
  caption: string;
  media: string[];
  followers: number;
}) {
  const img = media[0];
  const text = caption || "Metnin burada görünecek…";

  if (platform === "x") {
    return (
      <div className="rounded-[14px] border border-[var(--color-line-2)] p-3.5">
        <div className="flex gap-2.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--color-ink)] text-[13px] font-bold text-white">{handle[0]?.toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[14px]">
              <span className="font-bold text-[var(--color-ink)]">{handle}</span>
              <span className="text-[var(--color-ink-4)]">@{handle} · 1s</span>
            </div>
            <p className="mt-0.5 whitespace-pre-wrap text-[14px] leading-snug text-[var(--color-ink-2)]">{text}</p>
            {img && (
              <div className="relative mt-2 aspect-video w-full overflow-hidden rounded-[12px]">
                <Image src={img} alt="" fill className="object-cover" sizes="340px" />
              </div>
            )}
            <div className="mt-2.5 flex max-w-[240px] justify-between text-[var(--color-ink-4)]">
              <ChatCircle size={16} /><PaperPlaneTilt size={16} /><Heart size={16} /><BookmarkSimple size={16} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (platform === "linkedin") {
    return (
      <div className="rounded-[14px] border border-[var(--color-line-2)]">
        <div className="flex items-center gap-2.5 p-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-ink)] text-[13px] font-bold text-white">{handle[0]?.toUpperCase()}</div>
          <div className="min-w-0">
            <div className="text-[13.5px] font-semibold text-[var(--color-ink)]">{handle}</div>
            <div className="text-[11px] text-[var(--color-ink-4)]">{followers.toLocaleString("tr-TR")} takipçi · 1s</div>
          </div>
        </div>
        <p className="whitespace-pre-wrap px-3 pb-2 text-[13.5px] leading-relaxed text-[var(--color-ink-2)]">{text}</p>
        {img && (
          <div className="relative aspect-video w-full">
            <Image src={img} alt="" fill className="object-cover" sizes="340px" />
          </div>
        )}
        <div className="flex items-center gap-5 border-t border-[var(--color-line-2)] px-3 py-2 text-[var(--color-ink-4)]">
          <span className="text-[12px]">👍 Beğen</span><span className="text-[12px]">💬 Yorum</span><span className="text-[12px]">↻ Paylaş</span>
        </div>
      </div>
    );
  }

  if (platform === "tiktok" || platform === "youtube") {
    return (
      <div className="relative mx-auto aspect-[9/16] w-[230px] overflow-hidden rounded-[18px] bg-black">
        {img ? <Image src={img} alt="" fill className="object-cover opacity-90" sizes="230px" /> : <div className="grid h-full place-items-center text-white/40">Video</div>}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3">
          <div className="text-[12px] font-semibold text-white">@{handle}</div>
          <p className="mt-1 line-clamp-2 text-[12px] text-white/90">{text}</p>
        </div>
        <div className="absolute bottom-3 right-2 flex flex-col gap-3 text-white">
          <Heart size={22} weight="fill" /><ChatCircle size={22} weight="fill" /><PaperPlaneTilt size={22} weight="fill" />
        </div>
      </div>
    );
  }

  // instagram / facebook / threads / pinterest / bluesky → IG kart
  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--color-line-2)]">
      <div className="flex items-center gap-2.5 p-3">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--color-ink)] text-[12px] font-bold text-white">{handle[0]?.toUpperCase()}</div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold text-[var(--color-ink)]">{handle}</div>
        </div>
        <DotsThree size={20} className="text-[var(--color-ink-3)]" />
      </div>
      <div className="relative aspect-square w-full bg-[var(--color-fill)]">
        {img ? <Image src={img} alt="" fill className="object-cover" sizes="340px" /> : <div className="grid h-full place-items-center text-[var(--color-ink-4)]"><MagicWand size={28} /></div>}
      </div>
      <div className="flex items-center gap-4 px-3 pt-3 text-[var(--color-ink)]">
        <Heart size={22} /><ChatCircle size={22} /><PaperPlaneTilt size={22} /><BookmarkSimple size={22} className="ml-auto" />
      </div>
      <div className="px-3 pb-3 pt-2">
        <p className="text-[13px] leading-relaxed text-[var(--color-ink-2)]">
          <span className="font-semibold text-[var(--color-ink)]">{handle} </span>
          {text}
        </p>
      </div>
    </div>
  );
}

const LIMITS: Partial<Record<PlatformKey, number>> = {
  x: 280,
  bluesky: 300,
  threads: 500,
  instagram: 2200,
  tiktok: 2200,
  linkedin: 3000,
  facebook: 5000,
  youtube: 5000,
  pinterest: 500,
};

function CharLimit({ platform, text }: { platform: PlatformKey; text: string }) {
  const limit = LIMITS[platform];
  if (!limit) return null;
  const over = text.length > limit;
  return (
    <div className={cn("mt-1.5 text-[12px]", over ? "font-semibold text-[var(--color-red)]" : "text-[var(--color-ink-4)]")}>
      {text.length} / {limit} {over && "— limit aşıldı"}
    </div>
  );
}

function ToolbarLink({ icon: Icon, label, href }: { icon: React.ElementType; label: string; href: string }) {
  return (
    <a href={href} className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-line-2)] bg-white px-3 py-2 text-[13px] font-medium text-[var(--color-ink-2)] transition-colors hover:bg-[var(--color-fill)]">
      <Icon size={16} /> {label}
    </a>
  );
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  title,
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title ?? label}
      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-line-2)] bg-white px-3 py-2 text-[13px] font-medium text-[var(--color-ink-2)] transition-colors hover:bg-[var(--color-fill)]"
    >
      <Icon size={16} /> {label}
    </button>
  );
}

/* ---------- UTM oluşturucu + (mock) link kısaltıcı ---------- */
function UtmBuilder({ onInsert }: { onInsert: (link: string) => void }) {
  const [url, setUrl] = React.useState("");
  const [campaign, setCampaign] = React.useState("");
  const [source, setSource] = React.useState("");
  const [medium, setMedium] = React.useState("social");
  const [shorten, setShorten] = React.useState(true);

  // Geçerli bir URL'den UTM'li tam linki üret.
  const fullUrl = React.useMemo(() => {
    const raw = url.trim();
    if (!raw) return null;
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let u: URL;
    try {
      u = new URL(withProto);
    } catch {
      return null;
    }
    if (source.trim()) u.searchParams.set("utm_source", source.trim());
    if (medium.trim()) u.searchParams.set("utm_medium", medium.trim());
    if (campaign.trim()) u.searchParams.set("utm_campaign", campaign.trim());
    return u.toString();
  }, [url, campaign, source, medium]);

  // Mock kısaltma — deterministik bir kısa kod üretir (gerçek API yok).
  const shortUrl = React.useMemo(() => {
    if (!fullUrl) return null;
    let h = 0;
    for (let i = 0; i < fullUrl.length; i++) h = (h * 31 + fullUrl.charCodeAt(i)) >>> 0;
    const code = h.toString(36).slice(0, 6).padEnd(6, "0");
    return `postly.link/${code}`;
  }, [fullUrl]);

  const result = shorten ? shortUrl : fullUrl;
  const inputCls =
    "w-full rounded-[10px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-2.5 py-2 text-[13px] text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-ink-4)] focus:border-[var(--color-line)] focus:bg-white";

  return (
    <div className="space-y-2.5">
      <div className="ds-eyebrow pb-0.5">UTM linki oluştur</div>
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="örn. marka.com/kampanya"
        className={inputCls}
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="kaynak (instagram)"
          className={inputCls}
        />
        <input
          value={medium}
          onChange={(e) => setMedium(e.target.value)}
          placeholder="ortam (social)"
          className={inputCls}
        />
      </div>
      <input
        value={campaign}
        onChange={(e) => setCampaign(e.target.value)}
        placeholder="kampanya (yaz-indirimi)"
        className={inputCls}
      />

      <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-[var(--color-ink-2)]">
        <input
          type="checkbox"
          checked={shorten}
          onChange={(e) => setShorten(e.target.checked)}
          className="h-3.5 w-3.5 accent-[var(--color-accent)]"
        />
        postly.link ile kısalt
      </label>

      {result && (
        <div className="truncate rounded-[8px] bg-[var(--color-fill)] px-2.5 py-2 text-[12px] text-[var(--color-ink-3)]">
          {result}
        </div>
      )}

      <button
        type="button"
        disabled={!result}
        onClick={() => result && onInsert(result)}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[var(--color-accent)] py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[var(--ds-panel-2)] disabled:text-[var(--ds-text-4)]"
      >
        <LinkSimple size={15} weight="bold" /> Metne ekle
      </button>
      {!fullUrl && url.trim() && (
        <p className="text-[11.5px] text-[var(--color-red)]">Geçerli bir URL gir.</p>
      )}
    </div>
  );
}

function ChecklistRow({ label, value, tone }: { label: string; value: string; tone: "green" | "orange" | "red" }) {
  const color = tone === "green" ? "text-[var(--color-green)]" : tone === "orange" ? "text-[var(--color-orange)]" : "text-[var(--color-red)]";
  const valColor = tone === "green" ? "text-[#1a7431]" : tone === "orange" ? "text-[#b25e00]" : "text-[var(--color-red)]";
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-[13.5px] text-[var(--color-ink-2)]">
        <CheckCircle size={16} weight="fill" className={color} />
        {label}
      </span>
      <span className={cn("text-[13px] font-semibold", valColor)}>{value}</span>
    </div>
  );
}
