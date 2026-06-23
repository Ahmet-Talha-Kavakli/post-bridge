"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Lightbulb,
  Sparkle,
  BookmarkSimple,
  PenNib,
  FishSimple,
  ArrowRight,
  Plus,
} from "@phosphor-icons/react";
import {
  PageHeader,
  PageBody,
  Card,
  Segmented,
  DsButton,
  Badge,
  EmptyState,
  useToast,
} from "@/components/ds";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { IDEAS, type ContentIdea } from "@/lib/mock";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "all", label: "Tümü" },
  { value: "saved", label: "Kaydedilenler" },
];

// AI'dan gelen ham öğeleri ContentIdea'ya çevir (güvenli platform fallback'i ile)
const VALID_PLATFORMS: PlatformKey[] = [
  "instagram",
  "tiktok",
  "linkedin",
  "x",
  "youtube",
  "facebook",
  "threads",
  "pinterest",
  "bluesky",
];

function toIdeas(
  items: { title?: string; format?: string; platform?: string; angle?: string }[],
  fallbackPlatform: PlatformKey,
): ContentIdea[] {
  const stamp = Date.now();
  return items
    .filter((it) => it.title)
    .map((it, i) => ({
      id: `gen-${stamp}-${i}`,
      title: it.title!,
      format: it.format ?? "Gönderi",
      platform: (VALID_PLATFORMS.includes(it.platform as PlatformKey)
        ? it.platform
        : fallbackPlatform) as PlatformKey,
      angle: it.angle ?? "",
      saved: false,
    }));
}

function IdeaCard({
  idea,
  index,
  onToggleSave,
  onDraft,
  onHook,
}: {
  idea: ContentIdea;
  index: number;
  onToggleSave: (id: string) => void;
  onDraft: (idea: ContentIdea) => void;
  onHook: (idea: ContentIdea) => void;
}) {
  return (
    <div className="animate-fade-up" style={{ animationDelay: `${index * 50}ms` }}>
      <Card className="group flex h-full flex-col transition-all hover:border-[var(--ds-border-strong)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{idea.format}</Badge>
            <PlatformLogo platform={idea.platform} size={20} />
          </div>
          <button
            onClick={() => onToggleSave(idea.id)}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-[var(--ds-radius-sm)] transition-colors hover:bg-[var(--ds-bg-subtle)]",
              idea.saved ? "text-[var(--color-accent)]" : "text-[var(--ds-text-4)] hover:text-[var(--ds-text-2)]",
            )}
            title={idea.saved ? "Kaydedildi" : "Kaydet"}
          >
            <BookmarkSimple size={17} weight={idea.saved ? "fill" : "regular"} />
          </button>
        </div>

        <h3 className="mt-3 text-[var(--ds-text-lg)] font-semibold leading-[1.35] tracking-[-0.01em] text-[var(--ds-text)]">
          {idea.title}
        </h3>
        <p className="mt-1.5 flex-1 text-[var(--ds-text-base)] text-[var(--ds-text-4)]">{idea.angle}</p>

        <div className="mt-4 flex items-center gap-2">
          <DsButton variant="primary" size="sm" className="flex-1" onClick={() => onDraft(idea)}>
            <PenNib size={14} weight="fill" /> Taslağa çevir
          </DsButton>
          <DsButton variant="ghost" size="sm" onClick={() => onHook(idea)}>
            <FishSimple size={14} weight="fill" /> Hook üret
          </DsButton>
        </div>
      </Card>
    </div>
  );
}

export default function IdeasPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [ideas, setIdeas] = React.useState<ContentIdea[]>(IDEAS);
  const [filter, setFilter] = React.useState("all");
  const [topic, setTopic] = React.useState("");
  const [generating, setGenerating] = React.useState(false);

  function toggleSave(id: string) {
    setIdeas((prev) => prev.map((i) => (i.id === id ? { ...i, saved: !i.saved } : i)));
  }

  async function runGenerate(seed: string, fallbackPlatform: PlatformKey) {
    if (generating) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "ideas", topic: seed, platform: fallbackPlatform, count: 4 }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Üretim başarısız oldu.", "error");
        return;
      }
      const fresh = toIdeas(data.items ?? [], fallbackPlatform);
      if (fresh.length) {
        setIdeas((prev) => [...fresh, ...prev]);
        setFilter("all");
        toast(data.source === "ai" ? "Yeni fikirler hazır" : "Örnek fikirler eklendi");
      } else {
        toast("Fikir üretilemedi, tekrar dene.", "error");
      }
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setGenerating(false);
    }
  }

  function generateFromTopic() {
    if (!topic.trim()) return;
    const seed = topic;
    setTopic("");
    void runGenerate(seed, "instagram");
  }

  function generateMore() {
    void runGenerate("markanın nişi", "instagram");
  }

  function draftFromIdea(idea: ContentIdea) {
    const caption = idea.angle ? `${idea.title}\n\n${idea.angle}` : idea.title;
    try {
      sessionStorage.setItem(
        "postly:draft",
        JSON.stringify({ caption, platform: idea.platform }),
      );
    } catch {
      /* yine de yönlendir */
    }
    router.push("/dashboard/composer");
  }

  function hookFromIdea(idea: ContentIdea) {
    try {
      sessionStorage.setItem("postly:ideaTopic", idea.title);
    } catch {
      /* yok say */
    }
    router.push("/dashboard/studio/hook");
  }

  const visible = filter === "saved" ? ideas.filter((i) => i.saved) : ideas;

  return (
    <>
      <PageHeader
        title="Fikir Üretici"
        description="Nişine özel içerik fikirleri"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Fikir Üretici" }]}
      />
      <PageBody className="space-y-5">
        {/* AI öneri strip */}
        <div className="relative overflow-hidden rounded-[var(--ds-radius-lg)] bg-[var(--color-ink)] p-5">
          <div className="pointer-events-none absolute right-[-5%] top-[-40%] h-[220px] w-[220px] rounded-full bg-[radial-gradient(circle,rgba(0,113,227,0.4),transparent_60%)] blur-3xl" />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-white/10">
              <Sparkle size={22} weight="fill" className="text-[#5aa9f5]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[var(--ds-text-lg)] font-semibold text-white">
                Nişin için 12 yeni fikir hazırladım.
              </div>
              <div className="mt-0.5 text-[var(--ds-text-base)] text-white/55">
                Beğendiklerini tek tıkla taslağa çevir, gerisini bana bırak.
              </div>
            </div>
            <button
              onClick={generateMore}
              disabled={generating}
              className="flex shrink-0 items-center gap-2 rounded-[var(--ds-radius)] bg-white px-4 py-2.5 text-[var(--ds-text-md)] font-semibold text-[var(--color-ink)] transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Sparkle size={16} weight="fill" /> {generating ? "Üretiliyor…" : "Daha fazla üret"}
            </button>
          </div>
        </div>

        {/* topic input + filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-[var(--ds-radius)] border border-[var(--ds-border-strong)] bg-[var(--ds-panel)] px-3 py-1.5 transition-all focus-within:border-[var(--color-accent)] focus-within:ds-focus">
            <Lightbulb size={16} className="shrink-0 text-[var(--ds-text-4)]" />
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generateFromTopic()}
              placeholder="Konu ver, fikir üret — ör. evde kahve demleme"
              className="min-w-0 flex-1 bg-transparent py-1.5 text-[var(--ds-text-md)] text-[var(--ds-text)] outline-none placeholder:text-[var(--ds-text-4)]"
            />
            <DsButton variant="dark" size="sm" onClick={generateFromTopic} disabled={!topic.trim() || generating}>
              <Plus size={14} weight="bold" /> Üret
            </DsButton>
          </div>
          <Segmented options={FILTERS} value={filter} onChange={setFilter} size="sm" />
        </div>

        {/* ideas grid */}
        {visible.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((idea, i) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                index={i}
                onToggleSave={toggleSave}
                onDraft={draftFromIdea}
                onHook={hookFromIdea}
              />
            ))}
          </div>
        ) : (
          <Card padded={false}>
            <EmptyState
              icon={BookmarkSimple}
              title="Henüz kaydedilen fikir yok"
              description="Beğendiğin fikirleri yer imine ekle, burada toplanır."
              action={
                <DsButton variant="ghost" size="sm" onClick={() => setFilter("all")}>
                  Tüm fikirlere dön <ArrowRight size={14} weight="bold" />
                </DsButton>
              }
            />
          </Card>
        )}
      </PageBody>
    </>
  );
}
