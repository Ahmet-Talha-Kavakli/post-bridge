"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UploadSimple,
  X,
  PlayCircle,
  WarningCircle,
  PlusCircle,
  DownloadSimple,
  TrashSimple,
  ImageSquare,
  Tag,
  Folder,
  CircleNotch,
  Check,
} from "@phosphor-icons/react";
import { addMediaItem, deleteMediaItem } from "@/lib/actions/manage";
import { cn, trNumber } from "@/lib/utils";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card } from "@/components/ds/card";
import { Segmented } from "@/components/ds/segmented";
import { Badge } from "@/components/ds/badge";
import { DsButton } from "@/components/ds/button";
import { FilterBar, FilterSpacer } from "@/components/ds/filter-bar";
import { SearchInput, Select } from "@/components/ds/field";
import { EmptyState } from "@/components/ds/empty";
import { useToast } from "@/components/ds/toast";

interface MediaView {
  id: string;
  url: string;
  name: string;
  type: string;
  tags: string[];
  folder: string | null;
  usedCount: number;
  createdAt: string;
}

export function MediaView({ media }: { media: MediaView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = React.useState("all");
  const [folder, setFolder] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [activeTag, setActiveTag] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<MediaView | null>(null);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [busy, setBusy] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  // Alt metin — şema alanı yok, oturum boyunca tutulur (kalıcı kayıt yok).
  const [altText, setAltText] = React.useState<Record<string, string>>({});

  function flash(msg: string, tone: "success" | "error" = "success") {
    toast(msg, tone);
  }

  // Klasörler ve etiketler veriden türetilir.
  const folders = React.useMemo(() => {
    const set = new Set<string>();
    for (const m of media) if (m.folder) set.add(m.folder);
    return Array.from(set);
  }, [media]);
  const allTags = React.useMemo(
    () => Array.from(new Set(media.flatMap((m) => m.tags))),
    [media],
  );

  const items = media.filter((m) => {
    if (filter === "image" && m.type !== "image") return false;
    if (filter === "video" && m.type !== "video") return false;
    if (folder !== "all" && m.folder !== folder) return false;
    if (activeTag && !m.tags.includes(activeTag)) return false;
    if (query && !m.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  async function readAndUpload(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) {
      flash("Sadece görsel dosyalar yüklenebilir.", "error");
      return;
    }
    setBusy(true);
    try {
      for (const file of list) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        await addMediaItem({
          url: dataUrl,
          name: file.name,
          type: "image",
          tags: [],
          folder: folder !== "all" ? folder : null,
        });
      }
      flash(`${list.length} dosya yüklendi`);
      router.refresh();
    } catch {
      flash("Yükleme başarısız oldu.", "error");
    } finally {
      setBusy(false);
    }
  }

  function togglePick(id: string) {
    setPicked((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  async function bulkDelete() {
    if (picked.size === 0) return;
    setBusy(true);
    try {
      for (const id of picked) await deleteMediaItem(id);
      flash(`${picked.size} dosya silindi`);
      setPicked(new Set());
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function deleteOne(id: string) {
    setBusy(true);
    try {
      await deleteMediaItem(id);
      flash("Dosya silindi");
      setSelected(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  function addToComposer(m: MediaView) {
    try {
      window.sessionStorage.setItem(
        "postly:draft",
        JSON.stringify({ mediaUrl: m.url }),
      );
    } catch {
      // sessionStorage erişilemezse sessizce devam et
    }
    router.push("/dashboard/composer");
  }

  const aiCount = media.filter((m) => m.tags.includes("ai")).length;

  return (
    <>
      <PageHeader
        title="Medya kütüphanesi"
        description={`${media.length} dosya${aiCount ? ` · ${aiCount} AI etiketli` : ""}`}
        actions={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) readAndUpload(e.target.files);
                e.target.value = "";
              }}
            />
            <DsButton
              size="sm"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
            >
              {busy ? (
                <CircleNotch size={16} className="animate-spin" />
              ) : (
                <UploadSimple size={16} weight="bold" />
              )}{" "}
              Yükle
            </DsButton>
          </>
        }
      />

      {/* bulk action bar */}
      {picked.size > 0 && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[var(--ds-border)] bg-[var(--ds-panel)] px-4 py-2 shadow-[var(--ds-shadow-pop)]">
          <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)] tnum">
            {picked.size} seçili
          </span>
          <button
            onClick={() => setPicked(new Set(items.map((m) => m.id)))}
            className="text-[var(--ds-text-base)] font-medium text-[var(--ds-text-4)] hover:text-[var(--ds-text-2)]"
          >
            Tümünü seç
          </button>
          <button
            onClick={() => setPicked(new Set())}
            className="text-[var(--ds-text-base)] font-medium text-[var(--ds-text-4)] hover:text-[var(--ds-text-2)]"
          >
            Temizle
          </button>
          <DsButton
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={bulkDelete}
            className="text-[var(--color-red)]"
          >
            <TrashSimple size={15} weight="bold" /> Sil
          </DsButton>
        </div>
      )}

      <PageBody className="flex gap-6">
        {/* folder rail */}
        <aside className="hidden w-52 shrink-0 lg:block">
          <div className="sticky top-[88px] space-y-5">
            <div>
              <div className="ds-eyebrow mb-2 px-2">
                Klasörler
              </div>
              <div className="space-y-0.5">
                {[{ key: "all", label: "Tümü" }, ...folders.map((f) => ({ key: f, label: f }))].map(
                  (f) => {
                    const active = folder === f.key;
                    return (
                      <button
                        key={f.key}
                        onClick={() => setFolder(f.key)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-[var(--ds-radius)] px-2.5 py-2 text-[var(--ds-text-md)] font-medium capitalize transition-colors",
                          active
                            ? "bg-[var(--ds-bg-subtle)] text-[var(--ds-text)]"
                            : "text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]",
                        )}
                      >
                        <Folder size={17} weight={active ? "fill" : "regular"} />
                        {f.label}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            {allTags.length > 0 && (
              <div>
                <div className="ds-eyebrow mb-2 px-2">
                  Etiketler
                </div>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {allTags.map((t) => {
                    const active = activeTag === t;
                    return (
                      <button
                        key={t}
                        onClick={() => setActiveTag(active ? null : t)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors",
                          active
                            ? "bg-[var(--color-ink)] text-white"
                            : "bg-[var(--ds-bg-subtle)] text-[var(--ds-text-2)] hover:bg-[var(--ds-panel-2)]",
                        )}
                      >
                        <Tag size={11} weight="fill" /> {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* main */}
        <div className="min-w-0 flex-1 space-y-4">
          <FilterBar>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Dosya ara…"
              className="w-full sm:w-56"
            />
            <Segmented
              value={filter}
              onChange={setFilter}
              size="sm"
              options={[
                { value: "all", label: "Tümü" },
                { value: "image", label: "Görsel" },
                { value: "video", label: "Video" },
              ]}
            />
            <FilterSpacer />
            <Select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              aria-label="Klasör"
              className="lg:hidden"
            >
              <option value="all">Tüm klasörler</option>
              {folders.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Select>
          </FilterBar>

          {/* drag-drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (e.dataTransfer.files) readAndUpload(e.dataTransfer.files);
            }}
            onClick={() => fileRef.current?.click()}
            className={cn(
              "flex cursor-pointer items-center justify-center gap-2 rounded-[var(--ds-radius-lg)] border border-dashed py-3 text-[var(--ds-text-md)] font-medium transition-colors",
              dragging
                ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-accent-ink)]"
                : "border-[var(--ds-border-strong)] text-[var(--ds-text-4)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent-ink)]",
            )}
          >
            <UploadSimple size={17} weight="bold" />
            Görselleri buraya sürükle veya yüklemek için tıkla
          </div>

          {items.length === 0 ? (
            <Card padded={false}>
              <EmptyState
                icon={ImageSquare}
                title={media.length === 0 ? "Henüz medya yok" : "Eşleşen dosya yok"}
                description={
                  media.length === 0
                    ? "Yukarıdan ilk görselini yükle."
                    : "Bu filtreye uyan dosya bulunamadı."
                }
                action={
                  media.length === 0 ? (
                    <DsButton size="sm" onClick={() => fileRef.current?.click()}>
                      <UploadSimple size={15} weight="bold" /> Yükle
                    </DsButton>
                  ) : undefined
                }
              />
            </Card>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((m) => {
                const isPicked = picked.has(m.id);
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "group relative aspect-square overflow-hidden rounded-[var(--ds-radius-lg)] border bg-[var(--ds-panel-2)] text-left",
                      isPicked
                        ? "border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]"
                        : "border-[var(--ds-border)]",
                    )}
                  >
                    <button
                      onClick={() => setSelected(m)}
                      className="absolute inset-0"
                      aria-label={m.name}
                    >
                      <Image
                        src={m.url}
                        alt={m.name}
                        fill
                        unoptimized={m.url.startsWith("data:")}
                        className="object-cover transition-transform duration-500 [transition-timing-function:var(--ease-out-apple)] group-hover:scale-[1.04]"
                        sizes="(max-width:640px) 50vw, 25vw"
                      />
                    </button>

                    {/* select checkbox */}
                    <button
                      onClick={() => togglePick(m.id)}
                      className={cn(
                        "absolute left-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-full border-2 transition-all",
                        isPicked
                          ? "border-white bg-[var(--color-accent)] text-white"
                          : "border-white/80 bg-black/30 text-transparent opacity-0 group-hover:opacity-100",
                      )}
                    >
                      <Check size={13} weight="bold" />
                    </button>

                    {m.type === "video" && (
                      <span className="pointer-events-none absolute right-2 top-2 grid h-[22px] w-[22px] place-items-center rounded-full bg-black/55 text-white backdrop-blur-md">
                        <PlayCircle size={14} weight="fill" />
                      </span>
                    )}

                    {m.usedCount >= 3 && (
                      <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[var(--color-orange)]/90 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        <WarningCircle size={11} weight="fill" /> {m.usedCount}×
                      </span>
                    )}

                    {/* hover overlay */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-black/70 to-transparent p-2.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <div className="truncate text-[12.5px] font-semibold text-white">{m.name}</div>
                      <div className="text-[11px] text-white/70">
                        {m.usedCount > 0 ? `${m.usedCount} gönderide kullanıldı` : "Henüz kullanılmadı"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* detail side panel */}
        {selected && (
          <>
            <div className="fixed inset-0 z-40 bg-black/20" onClick={() => setSelected(null)} />
            <aside className="fixed right-0 top-0 z-50 flex h-full w-[360px] flex-col border-l border-[var(--ds-border)] bg-[var(--ds-panel)] shadow-[var(--ds-shadow-pop)]">
              <div className="flex items-center justify-between border-b border-[var(--ds-border)] px-5 py-4">
                <h2 className="text-[var(--ds-text-title)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">Dosya bilgisi</h2>
                <button
                  onClick={() => setSelected(null)}
                  className="grid h-8 w-8 place-items-center rounded-full text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]"
                >
                  <X size={17} weight="bold" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-5 scroll-clean">
                <div className="relative aspect-square overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel-2)]">
                  <Image
                    src={selected.url}
                    alt={selected.name}
                    fill
                    unoptimized={selected.url.startsWith("data:")}
                    className="object-cover"
                    sizes="360px"
                  />
                  {selected.type === "video" && (
                    <div className="absolute inset-0 grid place-items-center">
                      <PlayCircle size={48} weight="fill" className="text-white/90 drop-shadow" />
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Meta label="Ad" value={selected.name} />
                  <Meta label="Tür" value={selected.type === "video" ? "Video" : "Görsel"} />
                  <Meta label="Kullanım sayısı" value={`${trNumber(selected.usedCount)} gönderi`} />
                  <Meta
                    label="Eklendi"
                    value={new Date(selected.createdAt).toLocaleDateString("tr-TR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  />
                  {selected.tags.length > 0 && (
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[var(--ds-text-base)] text-[var(--ds-text-4)]">Etiketler</span>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {selected.tags.map((t) => (
                          <Badge key={t} tone="neutral">
                            {t}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Alt metin — erişilebilirlik. Şema alanı olmadığından bu oturumda saklanır. */}
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="text-[var(--ds-text-base)] font-medium text-[var(--ds-text-2)]">
                      Alt metin
                    </span>
                    <Badge tone="neutral">oturum içi</Badge>
                  </div>
                  <textarea
                    value={altText[selected.id] ?? ""}
                    onChange={(e) =>
                      setAltText((prev) => ({ ...prev, [selected.id]: e.target.value }))
                    }
                    rows={2}
                    placeholder="Görseli kısaca tanımla (ekran okuyucular için)…"
                    className="w-full resize-none rounded-[var(--ds-radius)] border border-[var(--ds-border-strong)] bg-[var(--ds-panel)] px-3 py-2 text-[var(--ds-text-md)] text-[var(--ds-text)] outline-none ds-focus placeholder:text-[var(--ds-text-4)]"
                  />
                  <p className="mt-1 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                    Alt metin kalıcı olarak kaydedilmiyor — bu oturumda tutulur.
                  </p>
                </div>

                {selected.usedCount >= 3 && (
                  <div className="flex items-start gap-2 rounded-[var(--ds-radius)] bg-[color-mix(in_srgb,var(--color-orange)_12%,white)] px-3 py-2.5 text-[var(--ds-text-sm)] text-[#b25e00]">
                    <WarningCircle size={16} weight="fill" className="mt-0.5 shrink-0" />
                    Bu görsel sık kullanıldı. Tekrar yorgunluğunu önlemek için yenilemeyi düşün.
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-[var(--ds-border)] p-5">
                <DsButton className="w-full" onClick={() => addToComposer(selected)}>
                  <PlusCircle size={17} weight="fill" /> Composer&apos;a ekle
                </DsButton>
                <div className="grid grid-cols-2 gap-2">
                  <a href={selected.url} download={selected.name} className="contents">
                    <DsButton variant="secondary" className="w-full">
                      <DownloadSimple size={16} weight="bold" /> İndir
                    </DsButton>
                  </a>
                  <DsButton
                    variant="secondary"
                    className="text-[var(--color-red)]"
                    disabled={busy}
                    onClick={() => deleteOne(selected.id)}
                  >
                    <TrashSimple size={16} weight="bold" /> Sil
                  </DsButton>
                </div>
              </div>
            </aside>
          </>
        )}
      </PageBody>
    </>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[var(--ds-text-base)] text-[var(--ds-text-4)]">{label}</span>
      <span className="truncate text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{value}</span>
    </div>
  );
}
