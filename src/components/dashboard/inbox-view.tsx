"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Sparkle,
  Heart,
  EyeSlash,
  PlusCircle,
  PaperPlaneTilt,
  ChatCircle,
  At,
  EnvelopeSimple,
  X,
  ArrowsClockwise,
  CheckCircle,
  CircleNotch,
  BookmarkSimple,
} from "@phosphor-icons/react";
import { PlatformLogo, PLATFORM_META, type PlatformKey } from "@/components/brand/platform-logos";
import { cn } from "@/lib/utils";
import { markRead, replyToThread, markAllRead } from "@/lib/actions/inbox";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card } from "@/components/ds/card";
import { StatRow, StatTile } from "@/components/ds/stat";
import { Segmented } from "@/components/ds/segmented";
import { Badge } from "@/components/ds/badge";
import { DsButton } from "@/components/ds/button";
import { FilterBar, FilterSpacer } from "@/components/ds/filter-bar";
import { SearchInput, Textarea } from "@/components/ds/field";
import { EmptyState } from "@/components/ds/empty";
import { useToast } from "@/components/ds/toast";
import { Popover, PopoverItem, PopoverLabel } from "@/components/ds/popover";
import type { SavedReplyView } from "@/lib/queries";

const pk = (s: string) => s as PlatformKey;

// DB'den gelen thread şekli (getInbox)
interface Message {
  id: string;
  fromMe: boolean;
  text: string;
  createdAt: string;
}
interface Thread {
  id: string;
  platform: string;
  author: string;
  authorHandle: string | null;
  type: string;
  text: string;
  sentiment: string;
  unread: boolean;
  status: string;
  receivedAt: string;
  messages: Message[];
}

type FilterKey = "all" | "comment" | "dm" | "mention";
type SentimentKey = "all" | "positive" | "neutral" | "negative";
type Sentiment = "positive" | "neutral" | "negative";

const FILTER_OPTS: { value: FilterKey; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "comment", label: "Yorum" },
  { value: "dm", label: "DM" },
  { value: "mention", label: "Bahsetme" },
];

const SENTIMENT_OPTS: { value: SentimentKey; label: string }[] = [
  { value: "all", label: "Hepsi" },
  { value: "positive", label: "Olumlu" },
  { value: "neutral", label: "Nötr" },
  { value: "negative", label: "Olumsuz" },
];

const TYPE_ICON: Record<string, React.ElementType> = {
  comment: ChatCircle,
  dm: EnvelopeSimple,
  mention: At,
};

const SENTIMENT_DOT: Record<Sentiment, string> = {
  positive: "var(--color-green)",
  neutral: "var(--color-ink-4)",
  negative: "var(--color-red)",
};

const SENTIMENT_LABEL: Record<Sentiment, string> = {
  positive: "Olumlu",
  neutral: "Nötr",
  negative: "Olumsuz",
};

const SENTIMENT_TONE: Record<Sentiment, "green" | "neutral" | "red"> = {
  positive: "green",
  neutral: "neutral",
  negative: "red",
};

const AVATAR_COLORS = ["#ff6b6b", "#4dabf7", "#9775fa", "#20c997", "#ff922b", "#f06595", "#5c7cfa"];
function avatarColor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

function timeAgo(iso: string): string {
  const diff = new Date("2026-06-19T20:00:00").getTime() - new Date(iso).getTime();
  const m = Math.max(0, Math.round(diff / 60000));
  if (m < 60) return `${m} dk`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} sa`;
  return `${Math.round(h / 24)} g`;
}

// ── AI Yanıt Üretici ─────────────────────────────────────────────────
type ToneKey = "warm" | "professional" | "playful";
const TONE_OPTS: { value: ToneKey; label: string }[] = [
  { value: "warm", label: "Samimi" },
  { value: "professional", label: "Profesyonel" },
  { value: "playful", label: "Eğlenceli" },
];
type Variation = { label: string; text: string };

function authorName(t: Thread): string {
  const name = t.author.split(/[._\s]/)[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function generateVariations(t: Thread, tone: ToneKey, keywords: string[]): Variation[] {
  const cap = authorName(t);
  const neg = t.sentiment === "negative";
  const pos = t.sentiment === "positive";
  const mention = t.type === "mention";
  const flavor = keywords[0] ?? "sade";

  if (neg) {
    const base: Record<ToneKey, Variation[]> = {
      warm: [
        { label: "Samimi", text: `Merhaba ${cap}, beklemede kaldığınız için gerçekten üzgünüz 🙏 Siparişinizi hemen kontrol ediyoruz, birkaç dakika içinde kargo durumuyla size dönüyoruz.` },
        { label: "Çözüm odaklı", text: `Merhaba ${cap}, yaşadığınız gecikme için özür dileriz. Sipariş numaranızı DM'den paylaşır mısınız? Takibini bizzat yapıp en kısa sürede çözelim.` },
        { label: "Kısa", text: `Üzgünüz ${cap} 🙏 Hemen kontrol edip dönüyoruz.` },
      ],
      professional: [
        { label: "Profesyonel", text: `Sayın ${cap}, yaşanan gecikme için özür dileriz. Siparişinizi inceleyip kargo durumunu en kısa sürede tarafınıza ileteceğiz. Anlayışınız için teşekkür ederiz.` },
        { label: "Bilgilendirici", text: `Merhaba ${cap}, talebinizi aldık. Kargolarımız genelde 1-3 iş gününde teslim edilir; sizinkini öncelikli olarak kontrol edip bilgi vereceğiz.` },
        { label: "Kısa", text: `Merhaba ${cap}, durumu kontrol edip en kısa sürede dönüş yapacağız.` },
      ],
      playful: [
        { label: "Eğlenceli", text: `Ay ${cap}, bu bekleyiş ikimize de zor geldi 🙈 Hemen kargonun peşine düştük, birazdan müjdeli haberle dönüyoruz!` },
        { label: "Sıcak", text: `Merhaba ${cap}! Sabrın için kocaman teşekkürler 🙏 Siparişini şimdi kontrol ediyoruz, az kaldı söz.` },
        { label: "Kısa", text: `Tuttuk peşini ${cap}! Hemen dönüyoruz 🚀` },
      ],
    };
    return base[tone];
  }

  if (mention) {
    const base: Record<ToneKey, Variation[]> = {
      warm: [
        { label: "Samimi", text: `Merhaba ${cap}, ilgin için çok teşekkürler! İşbirliği detaylarını konuşmak için sana hemen DM'den yazıyoruz 🙌` },
        { label: "Davetkâr", text: `Selam ${cap}! Birlikte güzel işler çıkarabiliriz. DM'ini açtık, oradan ilerleyelim mi?` },
        { label: "Kısa", text: `Teşekkürler ${cap}! DM'den yazıyoruz 🙌` },
      ],
      professional: [
        { label: "Profesyonel", text: `Merhaba ${cap}, ilginiz için teşekkür ederiz. İşbirliği koşullarını paylaşmak üzere size özel mesajdan ulaşacağız.` },
        { label: "Resmî", text: `Sayın ${cap}, başvurunuzu aldık. Detaylı görüşmek için DM üzerinden iletişime geçeceğiz.` },
        { label: "Kısa", text: `Teşekkürler ${cap}, DM'den dönüş yapacağız.` },
      ],
      playful: [
        { label: "Eğlenceli", text: `Vay ${cap}, bunu duymak harika! 🎉 DM'ini açtık bile, hadi konuşalım!` },
        { label: "Enerjik", text: `Selam ${cap}! Bu işbirliğine bayıldık 🙌 Detaylar için DM'den yazıyoruz.` },
        { label: "Kısa", text: `İş başa düştü ${cap}! DM'deyiz 🚀` },
      ],
    };
    return base[tone];
  }

  if (pos) {
    const base: Record<ToneKey, Variation[]> = {
      warm: [
        { label: "Samimi", text: `Çok teşekkürler ${cap}! Bu güzel sözler bize enerji veriyor 💛 ${flavor} işlerimizi sevmen bizim için çok kıymetli.` },
        { label: "İçten", text: `Ne demek ${cap}, asıl biz teşekkür ederiz! Desteğin sayesinde daha iyisini yapmak için sabırsızlanıyoruz 🙌` },
        { label: "Kısa", text: `Teşekkürler ${cap}! 💛` },
      ],
      professional: [
        { label: "Profesyonel", text: `Değerli geri bildiriminiz için teşekkür ederiz ${cap}. Memnuniyetiniz bizim için en büyük motivasyon kaynağı.` },
        { label: "Bilgilendirici", text: `Teşekkür ederiz ${cap}! Sorunuz için: tüm ürün detaylarını profilimizdeki bağlantıda bulabilir, dilerseniz DM'den de yazabilirsiniz.` },
        { label: "Kısa", text: `Teşekkür ederiz ${cap}!` },
      ],
      playful: [
        { label: "Eğlenceli", text: `Aaa ${cap} bunu okuyunca gülümsedik 😄 Çok teşekkürler, devamı da geliyor, kaçırma!` },
        { label: "Coşkulu", text: `İşte bu ${cap}! 🎉 Desteğin için kocaman teşekkürler, seni çok sevdik 💛` },
        { label: "Kısa", text: `Teşekkürler ${cap} 🎉` },
      ],
    };
    return base[tone];
  }

  const base: Record<ToneKey, Variation[]> = {
    warm: [
      { label: "Samimi", text: `Merhaba ${cap}, sorun için teşekkürler! Memnuniyetle yardımcı olalım — detayları DM'den paylaşırsan sana en doğru bilgiyi verelim 🙌` },
      { label: "Yardımcı", text: `Selam ${cap}! Tüm seçenekler profilimizdeki bağlantıda mevcut; aradığını bulamazsan buradan yazman yeterli, hemen ileteyim.` },
      { label: "Kısa", text: `Tabii ${cap}, DM'den detay paylaşalım 🙌` },
    ],
    professional: [
      { label: "Profesyonel", text: `Merhaba ${cap}, sorunuz için teşekkür ederiz. İlgili bilgiyi profilimizdeki bağlantıda bulabilir, dilerseniz DM üzerinden de destek alabilirsiniz.` },
      { label: "Bilgilendirici", text: `Sayın ${cap}, ürün detay ve stok bilgisini en güncel haliyle DM üzerinden paylaşabiliriz. Size yardımcı olmaktan memnuniyet duyarız.` },
      { label: "Kısa", text: `Merhaba ${cap}, detayları DM'den iletelim.` },
    ],
    playful: [
      { label: "Eğlenceli", text: `Selam ${cap}! 👋 Merak etme, hemen anlatıyoruz — DM'den yaz, sana özel bilgi verelim!` },
      { label: "Enerjik", text: `İyi ki sordun ${cap}! ✨ Tüm detaylar profildeki linkte, takıldığın yer olursa buradayız.` },
      { label: "Kısa", text: `Hemen ${cap}! DM'den anlatalım ✨` },
    ],
  };
  return base[tone];
}

export function InboxView({
  threads,
  brandKeywords,
  savedReplies = [],
}: {
  threads: Thread[];
  brandKeywords: string[];
  savedReplies?: SavedReplyView[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = React.useState<FilterKey>("all");
  const [sentimentFilter, setSentimentFilter] = React.useState<SentimentKey>("all");
  const [query, setQuery] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [markingAll, setMarkingAll] = React.useState(false);

  // Optimistik gönderilen yanıtlar (router.refresh gelene kadar gösterilir).
  const [localReplies, setLocalReplies] = React.useState<Record<string, Message[]>>({});

  const firstUnread = threads.find((t) => t.unread) ?? threads[0];
  const [selectedId, setSelectedId] = React.useState(firstUnread?.id ?? "");
  const [reply, setReply] = React.useState("");

  const [aiPanelOpen, setAiPanelOpen] = React.useState(false);
  const [replyTone, setReplyTone] = React.useState<ToneKey>("warm");
  const [variations, setVariations] = React.useState<Variation[]>([]);

  const q = query.trim().toLowerCase();
  const list = threads.filter(
    (t) =>
      (filter === "all" || t.type === filter) &&
      (sentimentFilter === "all" || t.sentiment === sentimentFilter) &&
      (q === "" ||
        t.author.toLowerCase().includes(q) ||
        t.text.toLowerCase().includes(q)),
  );
  const selected = threads.find((t) => t.id === selectedId) ?? list[0] ?? threads[0];

  const unreadCount = threads.filter((t) => t.unread).length;
  const openCount = threads.filter((t) => t.status !== "done").length;
  const negCount = threads.filter((t) => t.sentiment === "negative").length;

  async function select(t: Thread) {
    setSelectedId(t.id);
    setReply("");
    setAiPanelOpen(false);
    setVariations([]);
    if (t.unread) {
      await markRead(t.id);
      router.refresh();
    }
  }

  function openAiPanel() {
    setReplyTone("warm");
    setVariations(generateVariations(selected, "warm", brandKeywords));
    setAiPanelOpen(true);
  }

  function changeTone(tone: ToneKey) {
    setReplyTone(tone);
    setVariations(generateVariations(selected, tone, brandKeywords));
  }

  async function handleSend() {
    if (!reply.trim() || !selected) return;
    const text = reply.trim();
    setSending(true);
    const res = await replyToThread(selected.id, text);
    setSending(false);
    if (res.ok) {
      // optimistik olarak konuşmaya ekle
      setLocalReplies((prev) => ({
        ...prev,
        [selected.id]: [
          ...(prev[selected.id] ?? []),
          { id: `local-${Date.now()}`, fromMe: true, text, createdAt: new Date().toISOString() },
        ],
      }));
      setReply("");
      setAiPanelOpen(false);
      toast("Yanıt gönderildi");
      router.refresh();
    } else {
      toast("Gönderim başarısız", "error");
    }
  }

  async function handleMarkAllRead() {
    setMarkingAll(true);
    const res = await markAllRead();
    setMarkingAll(false);
    if (res.ok) {
      toast("Tümü okundu işaretlendi");
      router.refresh();
    }
  }

  if (!selected) {
    return (
      <>
        <PageHeader title="Gelen kutusu" description="Yorum, DM ve bahsetmeler tek yerde" />
        <PageBody>
          <Card padded={false}>
            <EmptyState
              icon={EnvelopeSimple}
              title="Gelen kutusu boş"
              description="Yeni yorum, DM ve bahsetmeler burada görünecek."
            />
          </Card>
        </PageBody>
      </>
    );
  }

  const SelIcon = TYPE_ICON[selected.type] ?? ChatCircle;
  const selSentiment = selected.sentiment as Sentiment;
  // konuşma geçmişi: gelen mesaj + thread mesajları + optimistik yanıtlar
  const conversation: Message[] = [
    ...selected.messages,
    ...(localReplies[selected.id] ?? []),
  ];

  return (
    <>
      <PageHeader
        title="Gelen kutusu"
        description="Yorum, DM ve bahsetmeler tek yerde"
        actions={
          unreadCount > 0 ? (
            <DsButton
              variant="secondary"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={markingAll}
            >
              {markingAll ? <CircleNotch size={15} className="animate-spin" /> : <CheckCircle size={15} weight="fill" />}
              Tümünü okundu işaretle
            </DsButton>
          ) : undefined
        }
      />

      <PageBody className="space-y-4">
        {/* stats strip — gerçek sayılar */}
        <StatRow>
          <StatTile value={String(unreadCount)} label="Okunmamış" />
          <StatTile value={String(openCount)} label="Açık konuşma" />
          <StatTile value={String(negCount)} label="Olumsuz" />
        </StatRow>

        {/* filters row */}
        <FilterBar>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Mesajlarda ara…"
            className="w-full sm:w-64"
          />
          <Segmented
            options={SENTIMENT_OPTS}
            value={sentimentFilter}
            onChange={(v) => setSentimentFilter(v as SentimentKey)}
            size="sm"
          />
          <FilterSpacer />
        </FilterBar>

        {/* master-detail */}
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          {/* LEFT — list */}
          <Card padded={false} className="flex flex-col overflow-hidden">
            <div className="border-b border-[var(--ds-border)] p-3">
              <Segmented
                options={FILTER_OPTS}
                value={filter}
                onChange={(v) => setFilter(v as FilterKey)}
                size="sm"
                className="w-full [&>button]:flex-1"
              />
            </div>
            <div className="scroll-clean max-h-[560px] divide-y divide-[var(--ds-border-faint)] overflow-y-auto">
              {list.length === 0 ? (
                <EmptyState title="Bu filtrede mesaj yok" />
              ) : (
                list.map((t) => {
                  const active = t.id === selected.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => select(t)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors",
                        active
                          ? "bg-[color-mix(in_srgb,var(--color-accent)_8%,white)]"
                          : "hover:bg-[var(--ds-bg-subtle)]",
                      )}
                    >
                      <div className="relative shrink-0">
                        <div
                          className="grid h-9 w-9 place-items-center rounded-full text-[13px] font-semibold text-white"
                          style={{ background: avatarColor(t.id) }}
                        >
                          {t.author[0].toUpperCase()}
                        </div>
                        <PlatformLogo
                          platform={pk(t.platform)}
                          size={15}
                          className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                            {t.author}
                          </span>
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ background: SENTIMENT_DOT[t.sentiment as Sentiment] }}
                          />
                          <span className="ml-auto shrink-0 text-[var(--ds-text-xs)] text-[var(--ds-text-4)] tnum">
                            {timeAgo(t.receivedAt)}
                          </span>
                          {t.unread && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-accent)]" />
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
                          {t.text}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </Card>

          {/* RIGHT — detail */}
          <Card padded={false} className="flex flex-col overflow-hidden">
            {/* header */}
            <div className="flex items-center gap-3 border-b border-[var(--ds-border)] p-4">
              <div className="relative shrink-0">
                <div
                  className="grid h-10 w-10 place-items-center rounded-full text-[14px] font-semibold text-white"
                  style={{ background: avatarColor(selected.id) }}
                >
                  {selected.author[0].toUpperCase()}
                </div>
                <PlatformLogo
                  platform={pk(selected.platform)}
                  size={16}
                  className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">
                  {selected.author}
                </div>
                <div className="flex items-center gap-1.5 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                  <SelIcon size={13} />
                  {PLATFORM_META[pk(selected.platform)]?.name ?? selected.platform} · {timeAgo(selected.receivedAt)} önce
                </div>
              </div>
              <Badge tone={SENTIMENT_TONE[selSentiment]}>{SENTIMENT_LABEL[selSentiment]}</Badge>
            </div>

            {/* conversation */}
            <div className="flex-1 space-y-3 p-5">
              {/* gelen ilk mesaj */}
              <div className="flex items-start gap-3">
                <div
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white"
                  style={{ background: avatarColor(selected.id) }}
                >
                  {selected.author[0].toUpperCase()}
                </div>
                <div className="max-w-[80%] rounded-[16px] rounded-tl-[4px] bg-[var(--color-fill)] px-4 py-3 text-[14px] leading-relaxed text-[var(--color-ink)]">
                  {selected.text}
                </div>
              </div>

              {/* konuşma geçmişi (önceki + gönderilen yanıtlar) */}
              {conversation.map((m) =>
                m.fromMe ? (
                  <div key={m.id} className="flex items-start justify-end gap-3">
                    <div className="max-w-[80%] rounded-[16px] rounded-tr-[4px] bg-[var(--color-accent)] px-4 py-3 text-[14px] leading-relaxed text-white">
                      {m.text}
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="flex items-start gap-3">
                    <div
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white"
                      style={{ background: avatarColor(selected.id) }}
                    >
                      {selected.author[0].toUpperCase()}
                    </div>
                    <div className="max-w-[80%] rounded-[16px] rounded-tl-[4px] bg-[var(--color-fill)] px-4 py-3 text-[14px] leading-relaxed text-[var(--color-ink)]">
                      {m.text}
                    </div>
                  </div>
                ),
              )}
            </div>

            {/* composer */}
            <div className="border-t border-[var(--ds-border)] p-4">
              {aiPanelOpen && (
                <div className="mb-3 rounded-[var(--ds-radius-lg)] border border-[color-mix(in_srgb,var(--color-accent)_22%,white)] bg-[color-mix(in_srgb,var(--color-accent)_5%,white)] p-3.5">
                  <div className="flex items-center gap-2">
                    <Sparkle size={16} weight="fill" className="text-[var(--color-accent)]" />
                    <span className="text-[13.5px] font-semibold text-[var(--color-ink)]">
                      AI yanıt önerileri
                    </span>
                    <Badge tone="accent" className="ml-0.5">
                      <Sparkle size={11} weight="fill" /> Marka sesinde
                    </Badge>
                    <button
                      onClick={() => setAiPanelOpen(false)}
                      aria-label="Paneli kapat"
                      className="ml-auto grid h-7 w-7 place-items-center rounded-[8px] text-[var(--color-ink-4)] transition-colors hover:bg-white hover:text-[var(--color-ink)]"
                    >
                      <X size={15} weight="bold" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="shrink-0 text-[12px] font-medium text-[var(--color-ink-4)]">
                      Tonu değiştir
                    </span>
                    <Segmented
                      options={TONE_OPTS}
                      value={replyTone}
                      onChange={(v) => changeTone(v as ToneKey)}
                      size="sm"
                    />
                    <button
                      onClick={() => changeTone(replyTone)}
                      aria-label="Yeniden üret"
                      title="Yeniden üret"
                      className="ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-[8px] text-[var(--color-ink-3)] transition-colors hover:bg-white hover:text-[var(--color-ink)]"
                    >
                      <ArrowsClockwise size={15} weight="bold" />
                    </button>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {variations.map((v, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setReply(v.text);
                          setAiPanelOpen(false);
                        }}
                        className="ds-focus flex flex-col gap-1.5 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-3 text-left transition-all hover:border-[color-mix(in_srgb,var(--color-accent)_45%,white)] hover:shadow-[var(--ds-shadow-card)] active:scale-[0.99]"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-[0.03em] text-[var(--color-accent-ink)]">
                          {v.label}
                        </span>
                        <span className="line-clamp-4 text-[var(--ds-text-sm)] leading-relaxed text-[var(--ds-text-2)]">
                          {v.text}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={3}
                placeholder="Yanıtını yaz…"
              />

              <div className="mt-3 flex items-center gap-2">
                <DsButton
                  variant="secondary"
                  size="sm"
                  onClick={() => (aiPanelOpen ? setAiPanelOpen(false) : openAiPanel())}
                >
                  <Sparkle size={16} weight="fill" className="text-[var(--color-accent)]" />
                  AI yanıt öner
                </DsButton>

                <Popover
                  trigger={({ toggle }) => (
                    <DsButton variant="secondary" size="sm" onClick={toggle} title="Hazır yanıt ekle">
                      <BookmarkSimple size={16} />
                      Hazır yanıt
                    </DsButton>
                  )}
                  panelClassName="w-[300px]"
                >
                  {({ close }) => (
                    <>
                      <PopoverLabel>Hazır yanıtlar</PopoverLabel>
                      {savedReplies.length === 0 ? (
                        <div className="px-2.5 py-2 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                          Henüz hazır yanıt yok. Kütüphane&apos;den ekleyebilirsin.
                        </div>
                      ) : (
                        savedReplies.map((r) => (
                          <PopoverItem
                            key={r.id}
                            onClick={() => {
                              setReply(r.text);
                              close();
                            }}
                            className="flex-col items-start gap-0.5"
                          >
                            <span className="font-medium text-[var(--ds-text)]">{r.title}</span>
                            <span className="line-clamp-1 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                              {r.text}
                            </span>
                          </PopoverItem>
                        ))
                      )}
                    </>
                  )}
                </Popover>

                <div className="flex items-center gap-1">
                  <IconAction icon={Heart} label="Beğen" />
                  <IconAction icon={EyeSlash} label="Gizle" />
                  <IconAction icon={PlusCircle} label="İçerik oluştur" />
                </div>

                <DsButton
                  size="sm"
                  className="ml-auto"
                  disabled={!reply.trim() || sending}
                  onClick={handleSend}
                >
                  {sending ? <CircleNotch size={16} className="animate-spin" /> : <PaperPlaneTilt size={16} weight="fill" />}
                  Yanıtla
                </DsButton>
              </div>
            </div>
          </Card>
        </div>
      </PageBody>
    </>
  );
}

function IconAction({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <button
      title={label}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-[var(--ds-radius)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text)]"
    >
      <Icon size={18} />
    </button>
  );
}
