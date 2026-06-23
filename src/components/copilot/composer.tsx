"use client";

import * as React from "react";
import {
  Plus,
  Microphone,
  Waveform,
  ArrowUp,
  Stop,
  Paperclip,
  Camera,
  FolderSimple,
  Scroll,
  PuzzlePiece,
  MagnifyingGlass,
  Globe,
  CaretRight,
  Check,
  CaretDown,
  Lightning,
  Scales,
  Brain,
  X,
  Image as ImageIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ds";

export type Mode = "fast" | "balanced" | "deep";
export interface Attachment { name: string; kind: "image" | "file"; }

const MODES: { id: Mode; label: string; icon: React.ElementType; desc: string }[] = [
  { id: "fast", label: "Hızlı", icon: Lightning, desc: "Anlık yanıt, kısa görevler" },
  { id: "balanced", label: "Dengeli", icon: Scales, desc: "Hız ve kalite dengesi" },
  { id: "deep", label: "Derin", icon: Brain, desc: "Karmaşık analiz ve planlama" },
];

const PLUS_ITEMS = [
  { icon: Paperclip, label: "Dosya veya görsel ekle", kbd: "⌘U", action: "file" },
  { icon: Camera, label: "Ekran görüntüsü al", action: "shot" },
  { icon: FolderSimple, label: "Projeye ekle", caret: true, action: "project" },
  { divider: true },
  { icon: Scroll, label: "Beceriler", caret: true, action: "skills" },
  { icon: PuzzlePiece, label: "Bağlayıcılar", caret: true, action: "connectors" },
  { icon: MagnifyingGlass, label: "Eklenti ekle…", action: "plugins" },
  { divider: true },
  { icon: Globe, label: "Web'de ara", check: true, action: "web" },
] as const;

export function Composer({
  value,
  onChange,
  onSend,
  onStop,
  busy,
  attachments,
  onAddFiles,
  onRemoveAttachment,
  mode,
  onModeChange,
  large = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop: () => void;
  busy: boolean;
  attachments: Attachment[];
  onAddFiles: (f: FileList | null) => void;
  onRemoveAttachment: (i: number) => void;
  mode: Mode;
  onModeChange: (m: Mode) => void;
  large?: boolean;
}) {
  const [plusOpen, setPlusOpen] = React.useState(false);
  const [modeOpen, setModeOpen] = React.useState(false);
  const [web, setWeb] = React.useState(true);
  const taRef = React.useRef<HTMLTextAreaElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  }, [value]);

  React.useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setPlusOpen(false);
        setModeOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const activeMode = MODES.find((m) => m.id === mode)!;

  return (
    <div ref={wrapRef} className="relative">
      {/* attachments */}
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((a, i) => (
            <div key={i} className="flex items-center gap-1.5 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] px-2.5 py-1.5 text-[12.5px] text-[var(--ds-text-2)]">
              {a.kind === "image" ? <ImageIcon size={14} className="text-[var(--color-accent)]" /> : <Paperclip size={14} className="text-[var(--color-accent)]" />}
              <span className="max-w-[150px] truncate">{a.name}</span>
              <button onClick={() => onRemoveAttachment(i)} className="text-[var(--ds-text-4)] hover:text-[var(--ds-text)]"><X size={13} weight="bold" /></button>
            </div>
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border-strong)] bg-[var(--ds-panel)] shadow-[var(--ds-shadow-card)] transition-colors focus-within:border-[var(--color-accent)]">
        <input ref={fileRef} type="file" multiple accept="image/*,.pdf,.csv,.mp4" className="hidden" onChange={(e) => onAddFiles(e.target.files)} />

        {/* textarea (placeholder top-left) */}
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }}
          rows={large ? 2 : 1}
          placeholder="Bugün sana nasıl yardımcı olabilirim?"
          className={cn(
            "block w-full resize-none bg-transparent px-4 text-[15.5px] leading-[1.55] text-[var(--ds-text)] outline-none placeholder:text-[var(--ds-text-4)]",
            large ? "max-h-[200px] pt-4" : "max-h-[200px] pt-3.5",
          )}
        />

        {/* toolbar */}
        <div className="flex items-center gap-1 px-2.5 pb-2.5 pt-1.5">
          {/* + button */}
          <IconButton
            size="sm"
            onClick={() => { setPlusOpen((v) => !v); setModeOpen(false); }}
            className={cn(
              plusOpen && "border-[var(--ds-border-strong)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text)]",
            )}
          >
            <Plus size={17} weight="bold" />
          </IconButton>

          <div className="flex-1" />

          {/* mode selector */}
          <button
            onClick={() => { setModeOpen((v) => !v); setPlusOpen(false); }}
            className="flex items-center gap-1.5 rounded-[var(--ds-radius-sm)] px-2 py-1.5 text-[13px] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)]"
          >
            <activeMode.icon size={14} weight="fill" className="text-[var(--color-accent)]" />
            <span className="font-medium text-[var(--ds-text-2)]">{activeMode.label}</span>
            <CaretDown size={11} weight="bold" className="text-[var(--ds-text-4)]" />
          </button>

          {/* mic + voice */}
          <IconButton size="sm" className="border-transparent bg-transparent text-[var(--ds-text-4)]" title="Sesli yaz">
            <Microphone size={17} />
          </IconButton>
          <IconButton size="sm" className="border-transparent bg-transparent text-[var(--ds-text-4)]" title="Ses modu">
            <Waveform size={17} />
          </IconButton>

          {/* send / stop */}
          {busy ? (
            <IconButton onClick={onStop} size="sm" className="ml-0.5 border-transparent bg-[var(--color-ink)] text-white hover:bg-black hover:text-white" title="Durdur">
              <Stop size={15} weight="fill" />
            </IconButton>
          ) : (
            <IconButton onClick={onSend} disabled={!value.trim() && attachments.length === 0} size="sm" className="ml-0.5 border-transparent bg-[var(--color-ink)] text-white hover:bg-black hover:text-white disabled:bg-[var(--ds-border-strong)] disabled:text-white" title="Gönder">
              <ArrowUp size={16} weight="bold" />
            </IconButton>
          )}
        </div>
      </div>

      {/* + menu popover */}
      {plusOpen && (
        <div
          className="absolute bottom-[52px] left-0 z-50 w-[268px] overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-1.5 shadow-[var(--ds-shadow-pop)]"
          style={{ animation: "fade-up 0.16s var(--ease-out-apple) both" }}
        >
          {PLUS_ITEMS.map((it, i) =>
            "divider" in it ? (
              <div key={i} className="my-1 h-px bg-[var(--ds-border-faint)]" />
            ) : (
              <button
                key={i}
                onClick={() => {
                  if (it.action === "file") fileRef.current?.click();
                  if (it.action === "web") setWeb((w) => !w);
                  if (it.action !== "project" && it.action !== "skills" && it.action !== "connectors") setPlusOpen(false);
                }}
                className="ds-row flex w-full items-center gap-3 rounded-[var(--ds-radius-sm)] px-2.5 py-2 text-left text-[13.5px] text-[var(--ds-text-2)] transition-colors"
              >
                <it.icon size={17} className="shrink-0 text-[var(--ds-text-3)]" />
                <span className="flex-1">{it.label}</span>
                {"kbd" in it && it.kbd && <kbd className="rounded-[5px] bg-[var(--ds-bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ds-text-4)]">{it.kbd}</kbd>}
                {"caret" in it && it.caret && <CaretRight size={13} className="text-[var(--ds-text-4)]" />}
                {"check" in it && it.check && web && <Check size={15} weight="bold" className="text-[var(--color-accent)]" />}
              </button>
            ),
          )}
        </div>
      )}

      {/* mode popover */}
      {modeOpen && (
        <div
          className="absolute bottom-[52px] right-[88px] z-50 w-[244px] overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-1.5 shadow-[var(--ds-shadow-pop)]"
          style={{ animation: "fade-up 0.16s var(--ease-out-apple) both" }}
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => { onModeChange(m.id); setModeOpen(false); }}
              className="ds-row flex w-full items-start gap-3 rounded-[var(--ds-radius-sm)] px-2.5 py-2 text-left transition-colors"
            >
              <m.icon size={17} weight="fill" className="mt-0.5 shrink-0 text-[var(--color-accent)]" />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-semibold text-[var(--ds-text)]">{m.label}</div>
                <div className="text-[12px] text-[var(--ds-text-4)]">{m.desc}</div>
              </div>
              {m.id === mode && <Check size={15} weight="bold" className="mt-0.5 text-[var(--color-accent)]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
