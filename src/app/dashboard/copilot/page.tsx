"use client";

import * as React from "react";
import {
  Sparkle,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  ArrowClockwise,
  CalendarBlank,
  ChartBar,
  MagicWand,
  Lightbulb,
  PencilSimple,
  Paperclip,
  Plus,
  ChatCircleDots,
  SidebarSimple,
  Trash,
  Image as ImageIcon,
} from "@phosphor-icons/react";
import { Topbar } from "@/components/dashboard/topbar";
import { Markdown } from "@/components/copilot/markdown";
import { Composer, type Mode, type Attachment } from "@/components/copilot/composer";
import { DsButton, IconButton, Badge } from "@/components/ds";
import { cn } from "@/lib/utils";

interface Msg {
  id: number;
  role: "user" | "assistant";
  text: string;
  attachments?: Attachment[];
  streaming?: boolean;
  thinking?: boolean;
}

interface Conversation {
  id: number;
  title: string;
  messages: Msg[];
  updatedAt: string;
}

const SUGGESTIONS = [
  { icon: MagicWand, chip: "İçerik üret", label: "En iyi 3 içeriğimi yeniden paylaş", q: "Bu haftanın en iyi 3 içeriğini yeniden paylaş" },
  { icon: CalendarBlank, chip: "Planla", label: "Salı 19:00'a 3 gönderi planla", q: "Salı 19:00'a 3 gönderi planla" },
  { icon: ChartBar, chip: "Analiz et", label: "Hesaplarımın durumunu göster", q: "Hesaplarımın durumunu göster" },
  { icon: Lightbulb, chip: "Fikir bul", label: "Nişimde yükselen formatları öner", q: "Nişimde yükselen içerik formatlarını öner" },
  { icon: Sparkle, chip: "Postly'nin seçimi", label: "Bugün ne paylaşmalıyım?", q: "Bugün ne paylaşmamı önerirsin?" },
];

function MsgActions({ text, onRetry }: { text: string; onRetry: () => void }) {
  const [copied, setCopied] = React.useState(false);
  const [vote, setVote] = React.useState<"up" | "down" | null>(null);
  return (
    <div className="mt-2 flex items-center gap-0.5 opacity-0 transition-opacity group-hover/msg:opacity-100">
      <button
        onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
        className="grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text-2)]"
        title="Kopyala"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
      <button onClick={() => setVote(vote === "up" ? null : "up")} className={cn("grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] transition-colors hover:bg-[var(--ds-bg-subtle)]", vote === "up" ? "text-[var(--color-green)]" : "text-[var(--ds-text-3)] hover:text-[var(--ds-text-2)]")} title="İşe yaradı">
        <ThumbsUp size={14} weight={vote === "up" ? "fill" : "regular"} />
      </button>
      <button onClick={() => setVote(vote === "down" ? null : "down")} className={cn("grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] transition-colors hover:bg-[var(--ds-bg-subtle)]", vote === "down" ? "text-[var(--color-red)]" : "text-[var(--ds-text-3)] hover:text-[var(--ds-text-2)]")} title="İşe yaramadı">
        <ThumbsDown size={14} weight={vote === "down" ? "fill" : "regular"} />
      </button>
      <button onClick={onRetry} className="flex h-7 items-center gap-1.5 rounded-[var(--ds-radius-sm)] px-2 text-[var(--ds-text-xs)] font-medium text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text-2)]" title="Yeniden üret">
        <ArrowClockwise size={14} /> Yeniden üret
      </button>
    </div>
  );
}

export default function CopilotPage() {
  const [convos, setConvos] = React.useState<Conversation[]>([]);
  const [activeId, setActiveId] = React.useState<number | null>(null);
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(true);
  const [attachments, setAttachments] = React.useState<Attachment[]>([]);
  const [mode, setMode] = React.useState<Mode>("balanced");
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [editText, setEditText] = React.useState("");

  const idRef = React.useRef(0);
  const activeIdRef = React.useRef<number | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  const empty = messages.length === 0;

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function newChat() {
    abortRef.current?.abort();
    setActiveId(null);
    activeIdRef.current = null;
    setMessages([]);
    setInput("");
    setAttachments([]);
    setBusy(false);
  }

  function persistConvo(msgs: Msg[]) {
    const title = msgs.find((m) => m.role === "user")?.text.slice(0, 40) || "Yeni sohbet";
    const current = activeIdRef.current;
    if (current === null) {
      const id = ++idRef.current + 1000;
      activeIdRef.current = id;
      setActiveId(id);
      setConvos((c) => [{ id, title, messages: msgs, updatedAt: "Şimdi" }, ...c]);
    } else {
      setConvos((c) =>
        c.map((cv) => (cv.id === current ? { ...cv, title, messages: msgs, updatedAt: "Şimdi" } : cv)),
      );
    }
  }

  // Gerçek streaming: /api/ai/chat'e mesaj geçmişini gönder, token token oku.
  async function streamAssistant(history: Msg[]) {
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const aId = ++idRef.current;
    setMessages([...history, { id: aId, role: "assistant", text: "", thinking: true }]);

    let acc = "";
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          mode,
          messages: history.map((m) => ({ role: m.role, content: m.text })),
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("stream-failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      setMessages((m) =>
        m.map((msg) => (msg.id === aId ? { ...msg, thinking: false, streaming: true } : msg)),
      );

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => m.map((msg) => (msg.id === aId ? { ...msg, text: acc } : msg)));
      }
      finalize(history, aId, acc);
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        finalize(history, aId, acc);
      } else {
        finalize(history, aId, acc || "Bağlantıda bir sorun oldu, tekrar dener misin?");
      }
    }
  }

  function finalize(history: Msg[], aId: number, text: string) {
    const finalMsgs: Msg[] = [
      ...history,
      { id: aId, role: "assistant", text: text || "_(durduruldu)_" },
    ];
    setMessages(finalMsgs);
    persistConvo(finalMsgs);
    setBusy(false);
    abortRef.current = null;
  }

  function send(text: string) {
    if (!text.trim() || busy) return;
    setInput("");
    const userMsg: Msg = {
      id: ++idRef.current,
      role: "user",
      text,
      attachments: attachments.length ? attachments : undefined,
    };
    setAttachments([]);
    const history = [...messages, userMsg];
    setMessages(history);
    streamAssistant(history);
  }

  function stop() {
    abortRef.current?.abort();
  }

  function retryFrom(assistantId: number) {
    const idx = messages.findIndex((m) => m.id === assistantId);
    if (idx < 1) return;
    const history = messages.slice(0, idx);
    streamAssistant(history);
  }

  function saveEdit(userId: number) {
    const idx = messages.findIndex((m) => m.id === userId);
    if (idx < 0) return;
    const edited = { ...messages[idx], text: editText };
    const history = [...messages.slice(0, idx), edited];
    setMessages(history);
    setEditingId(null);
    streamAssistant(history);
  }

  function addFiles(files: FileList | null) {
    if (!files) return;
    const next = Array.from(files).map((f) => ({
      name: f.name,
      kind: f.type.startsWith("image/") ? ("image" as const) : ("file" as const),
    }));
    setAttachments((a) => [...a, ...next].slice(0, 4));
  }

  return (
    <div className="flex h-full">
      {/* ===== history sidebar ===== */}
      {historyOpen && (
        <div className="hidden w-[248px] shrink-0 flex-col border-r border-[var(--ds-border-faint)] bg-[var(--ds-bg-subtle)] xl:flex">
          <div className="p-3">
            <DsButton variant="dark" size="md" onClick={newChat} className="w-full">
              <Plus size={16} weight="bold" /> Yeni sohbet
            </DsButton>
          </div>
          <div className="px-3 pb-1.5 ds-eyebrow text-[var(--ds-text-4)]">
            Geçmiş
          </div>
          <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3 scroll-clean">
            {convos.map((c) => (
              <button
                key={c.id}
                onClick={() => { abortRef.current?.abort(); setActiveId(c.id); activeIdRef.current = c.id; setMessages(c.messages); setBusy(false); }}
                className={cn(
                  "group/h flex w-full items-center gap-2.5 rounded-[var(--ds-radius)] px-2.5 py-2 text-left transition-colors",
                  c.id === activeId ? "bg-[var(--ds-panel)] shadow-[var(--ds-shadow-card)]" : "ds-row",
                )}
              >
                <ChatCircleDots size={15} className="shrink-0 text-[var(--ds-text-4)]" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[var(--ds-text-sm)] font-medium text-[var(--ds-text)]">{c.title}</div>
                  <div className="text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">{c.updatedAt}</div>
                </div>
                <Trash size={13} className="shrink-0 text-[var(--ds-text-4)] opacity-0 transition-opacity hover:text-[var(--color-red)] group-hover/h:opacity-100" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===== chat column ===== */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title="AI Komuta"
          subtitle="Sosyal medyanı sohbetle yönet"
          action={
            <div className="flex items-center gap-2">
              <IconButton
                size="md"
                onClick={() => setHistoryOpen((v) => !v)}
                className="hidden border-transparent bg-transparent text-[var(--ds-text-3)] xl:inline-grid"
                title="Geçmiş paneli"
              >
                <SidebarSimple size={18} />
              </IconButton>
              <Badge tone="accent">
                <Sparkle size={13} weight="fill" /> AI hazır
              </Badge>
            </div>
          }
        />

        <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-clean">
          {empty ? (
            <div className="mx-auto flex h-full w-full max-w-[720px] flex-col items-center justify-center px-5">
              {/* serif greeting with mark */}
              <div className="mb-7 flex items-center gap-3">
                <Sparkle size={30} weight="fill" className="text-[var(--color-accent)]" />
                <h2 className="font-serif text-[40px] font-medium tracking-[-0.01em] text-[var(--color-ink)]">
                  Bugün ne üretelim?
                </h2>
              </div>

              {/* centered large composer */}
              <div className="w-full">
                <Composer
                  value={input}
                  onChange={setInput}
                  onSend={() => send(input)}
                  onStop={stop}
                  busy={busy}
                  attachments={attachments}
                  onAddFiles={addFiles}
                  onRemoveAttachment={(i) => setAttachments((arr) => arr.filter((_, j) => j !== i))}
                  mode={mode}
                  onModeChange={setMode}
                  large
                />
              </div>

              {/* prompt-type chips */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => send(s.q)}
                    className="flex items-center gap-1.5 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] px-3 py-2 text-[13px] font-medium text-[var(--ds-text-2)] transition-colors hover:bg-[var(--ds-bg-subtle)]"
                  >
                    <s.icon size={15} weight="fill" className="text-[var(--color-accent)]" />
                    {s.chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-[760px] px-5 py-8">
              {messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="group/msg mb-8 flex flex-col items-end">
                    {editingId === m.id ? (
                      <div className="w-full max-w-[85%] rounded-[var(--ds-radius-lg)] border border-[var(--color-accent)] bg-[var(--ds-panel)] p-2">
                        <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={2} className="w-full resize-none bg-transparent px-2 py-1 text-[15px] text-[var(--ds-text)] outline-none" autoFocus />
                        <div className="flex justify-end gap-2 p-1">
                          <DsButton variant="ghost" size="sm" onClick={() => setEditingId(null)}>İptal</DsButton>
                          <DsButton variant="dark" size="sm" onClick={() => saveEdit(m.id)}>Gönder</DsButton>
                        </div>
                      </div>
                    ) : (
                      <>
                        {m.attachments && (
                          <div className="mb-1.5 flex flex-wrap justify-end gap-1.5">
                            {m.attachments.map((a, i) => (
                              <div key={i} className="flex items-center gap-1.5 rounded-[var(--ds-radius-sm)] border border-[var(--ds-border)] bg-[var(--ds-panel)] px-2.5 py-1.5 text-[12px] text-[var(--ds-text-2)]">
                                {a.kind === "image" ? <ImageIcon size={13} /> : <Paperclip size={13} />}
                                {a.name}
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="max-w-[85%] rounded-[var(--ds-radius-lg)] rounded-tr-[var(--ds-radius-sm)] bg-[var(--ds-bg-subtle)] px-4 py-2.5 text-[15px] leading-[1.6] text-[var(--ds-text)]">
                          {m.text}
                        </div>
                        {!busy && (
                          <button
                            onClick={() => { setEditingId(m.id); setEditText(m.text); }}
                            className="mt-1.5 flex items-center gap-1 text-[12px] text-[var(--ds-text-4)] opacity-0 transition-opacity hover:text-[var(--ds-text-2)] group-hover/msg:opacity-100"
                          >
                            <PencilSimple size={13} /> Düzenle
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div key={m.id} className="group/msg mb-9 flex gap-4">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--color-ink)]">
                      <Sparkle size={16} weight="fill" className="text-[#5aa9f5]" />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      {m.thinking ? (
                        <div className="flex items-center gap-2 text-[14px] text-[var(--ds-text-4)]">
                          <span className="inline-flex gap-1">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--ds-text-4)] [animation-delay:0ms]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--ds-text-4)] [animation-delay:150ms]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--ds-text-4)] [animation-delay:300ms]" />
                          </span>
                          Düşünüyor…
                        </div>
                      ) : (
                        <>
                          <Markdown text={m.text} />
                          {m.streaming && (
                            <span className="ml-0.5 inline-block h-[16px] w-[7px] translate-y-[2px] animate-pulse rounded-sm bg-[var(--color-accent)]" />
                          )}
                          {!m.streaming && <MsgActions text={m.text} onRetry={() => retryFrom(m.id)} />}
                        </>
                      )}
                    </div>
                  </div>
                ),
              )}
            </div>
          )}
        </div>

        {/* docked composer (only when conversation started) */}
        {!empty && (
          <div className="border-t border-[var(--ds-border-faint)] bg-[var(--ds-panel)] px-5 py-4">
            <div className="mx-auto max-w-[760px]">
              <Composer
                value={input}
                onChange={setInput}
                onSend={() => send(input)}
                onStop={stop}
                busy={busy}
                attachments={attachments}
                onAddFiles={addFiles}
                onRemoveAttachment={(i) => setAttachments((arr) => arr.filter((_, j) => j !== i))}
                mode={mode}
                onModeChange={setMode}
              />
              <p className="mt-2 text-center text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">
                Postly AI hata yapabilir. Önemli planları onaylamadan önce kontrol et.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
