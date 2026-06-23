"use client";

import * as React from "react";
import { CheckCircle, WarningCircle, Info, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type ToastTone = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

const ToastCtx = React.createContext<{
  toast: (message: string, tone?: ToastTone) => void;
} | null>(null);

let _id = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  const toast = React.useCallback((message: string, tone: ToastTone = "success") => {
    const id = ++_id;
    setItems((s) => [...s, { id, message, tone }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 3200);
  }, []);

  const dismiss = (id: number) => setItems((s) => s.filter((t) => t.id !== id));

  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2">
        {items.map((t) => (
          <Toast key={t.id} item={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastCtx);
  // Provider yoksa sessizce no-op döndür (sayfa tek başına test edilebilsin).
  return ctx ?? { toast: () => {} };
}

const TONE_ICON = { success: CheckCircle, error: WarningCircle, info: Info };
const TONE_COLOR = {
  success: "text-[var(--color-green)]",
  error: "text-[var(--color-red)]",
  info: "text-[var(--color-accent)]",
};

function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const Icon = TONE_ICON[item.tone];
  return (
    <div
      className="pointer-events-auto flex animate-fade-up items-center gap-2.5 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] py-2.5 pl-3 pr-2.5 shadow-[var(--ds-shadow-pop)]"
      style={{ animationDuration: "0.25s" }}
    >
      <Icon size={17} weight="fill" className={cn("shrink-0", TONE_COLOR[item.tone])} />
      <span className="text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{item.message}</span>
      <button onClick={onDismiss} className="ml-1 shrink-0 text-[var(--ds-text-4)] hover:text-[var(--ds-text)]">
        <X size={14} weight="bold" />
      </button>
    </div>
  );
}
