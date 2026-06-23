"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  FishSimple,
  Sparkle,
  Copy,
  Check,
  ArrowClockwise,
  BookmarkSimple,
  PenNib,
} from "@phosphor-icons/react";
import {
  PageHeader,
  PageBody,
  Card,
  Input,
  FieldLabel,
  Segmented,
  DsButton,
  Badge,
  EmptyState,
  Skeleton,
  useToast,
} from "@/components/ds";
import { cn } from "@/lib/utils";

const STYLES = [
  { value: "merak", label: "Merak" },
  { value: "cesur", label: "Cesur" },
  { value: "liste", label: "Liste" },
  { value: "soru", label: "Soru" },
];

interface Hook {
  text: string;
  style?: string;
}

function HookRow({
  hook,
  index,
  onSend,
}: {
  hook: Hook;
  index: number;
  onSend: (h: Hook) => void;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  return (
    <div className="animate-fade-up" style={{ animationDelay: `${index * 60}ms` }}>
      <Card padded={false} className="group flex items-start gap-3 p-4 transition-colors hover:border-[var(--ds-border-strong)]">
        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--ds-bg-subtle)] text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)] tnum">
          {index + 1}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[var(--ds-text-md)] leading-[1.5] text-[var(--ds-text)]">{hook.text}</p>
          {hook.style && (
            <span className="mt-1.5 inline-block">
              <Badge tone="neutral">{hook.style}</Badge>
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onSend(hook)}
            className="grid h-8 w-8 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-4)] transition-colors hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--color-accent-ink)]"
            title="Writer'a gönder"
          >
            <PenNib size={15} weight="fill" />
          </button>
          <button
            onClick={() => { navigator.clipboard?.writeText(hook.text); setCopied(true); toast("Kopyalandı"); setTimeout(() => setCopied(false), 1500); }}
            className="grid h-8 w-8 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-4)] transition-colors hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text-2)]"
            title="Kopyala"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
          <button
            onClick={() => setSaved((s) => !s)}
            className={cn("grid h-8 w-8 place-items-center rounded-[var(--ds-radius-sm)] transition-colors hover:bg-[var(--ds-bg-subtle)]", saved ? "text-[var(--color-accent)]" : "text-[var(--ds-text-4)] hover:text-[var(--ds-text-2)]")}
            title="Kaydet"
          >
            <BookmarkSimple size={15} weight={saved ? "fill" : "regular"} />
          </button>
        </div>
      </Card>
    </div>
  );
}

export default function HookPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [topic, setTopic] = React.useState("");
  const [style, setStyle] = React.useState("merak");
  const [hooks, setHooks] = React.useState<Hook[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [source, setSource] = React.useState<string | null>(null);

  // Fikir Üretici'den "Hook üret" ile gelindiyse konuyu önceden doldur
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const seed = window.sessionStorage.getItem("postly:ideaTopic");
      if (seed) {
        window.sessionStorage.removeItem("postly:ideaTopic");
        setTopic(seed);
      }
    } catch {
      /* yok say */
    }
  }, []);

  async function generate() {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setHooks([]);
    setSource(null);
    const styleLabel = STYLES.find((s) => s.value === style)?.label ?? style;
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "hook",
          topic: `${topic} (tercih edilen stil: ${styleLabel})`,
          platform: "instagram",
          count: 6,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Üretim başarısız oldu.", "error");
        setLoading(false);
        return;
      }
      const items: Hook[] = (data.items ?? []).map((it: { text?: string; style?: string }) => ({
        text: it.text ?? "",
        style: it.style,
      })).filter((h: Hook) => h.text);
      setHooks(items);
      setSource(data.source ?? null);
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setLoading(false);
    }
  }

  function sendToWriter(h: Hook) {
    try {
      sessionStorage.setItem(
        "postly:draft",
        JSON.stringify({ caption: h.text, platform: "instagram" }),
      );
    } catch {
      /* yine de yönlendir */
    }
    router.push("/dashboard/studio/writer");
  }

  return (
    <>
      <PageHeader
        title="Hook Üretici"
        description="Scroll'u durduran açılış cümleleri"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Hook Üretici" }]}
      />
      <PageBody width="narrow" className="space-y-5">
        {/* input panel */}
        <Card>
          <FieldLabel>Konu</FieldLabel>
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generate()}
            placeholder="ör. yeni kahve menümüzü tanıtmak"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <FieldLabel>Stil</FieldLabel>
              <Segmented options={STYLES} value={style} onChange={setStyle} size="sm" />
            </div>
            <DsButton variant="dark" className="self-end" onClick={generate} disabled={!topic.trim() || loading}>
              <Sparkle size={16} weight="fill" />
              {loading ? "Üretiliyor…" : hooks.length ? "Yeniden üret" : "6 hook üret"}
            </DsButton>
          </div>
        </Card>

        {/* results */}
        {loading && (
          <div className="space-y-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[58px] rounded-[var(--ds-radius-lg)]" />
            ))}
          </div>
        )}

        {!loading && hooks.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
                <FishSimple size={15} weight="fill" className="text-[var(--color-accent)]" /> {hooks.length} hook hazır
                {source && source !== "ai" && <Badge tone="neutral">Örnek</Badge>}
              </div>
              <DsButton variant="ghost" size="sm" onClick={generate}>
                <ArrowClockwise size={14} /> Varyasyon üret
              </DsButton>
            </div>
            {hooks.map((h, i) => (
              <HookRow key={`${style}-${i}-${h.text}`} hook={h} index={i} onSend={sendToWriter} />
            ))}
          </div>
        )}

        {!loading && hooks.length === 0 && (
          <Card padded={false}>
            <EmptyState
              icon={FishSimple}
              title="Bir konu yaz, 6 hook üretelim"
              description="Aynı konudan farklı stillerde scroll-durduran açılışlar."
            />
          </Card>
        )}
      </PageBody>
    </>
  );
}
