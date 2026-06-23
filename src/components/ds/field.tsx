"use client";

import * as React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const BASE =
  "w-full rounded-[var(--ds-radius)] border border-[var(--ds-border-strong)] bg-[var(--ds-panel)] text-[var(--ds-text-md)] text-[var(--ds-text)] outline-none transition-all ds-focus placeholder:text-[var(--ds-text-4)]";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn(BASE, "h-9 px-3", className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(BASE, "resize-none px-3 py-2.5 leading-relaxed", className)} {...props} />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select ref={ref} className={cn(BASE, "h-9 px-2.5", className)} {...props}>
    {children}
  </select>
));
Select.displayName = "Select";

/** SearchInput — leading magnifier, used in filter bars. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Ara…",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <MagnifyingGlass
        size={15}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ds-text-4)]"
      />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(BASE, "h-9 pl-9 pr-3")}
      />
    </div>
  );
}

/** FieldLabel — consistent label for form fields. */
export function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[var(--ds-text-base)] font-medium text-[var(--ds-text-2)]">
      {children}
    </label>
  );
}
