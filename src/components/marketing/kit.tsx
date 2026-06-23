"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/* ============================================================
   POSTLY next-gen marketing kit — reusable scroll-driven blocks
   ============================================================ */

/** Section eyebrow + heading block */
export function SectionHead({
  eyebrow,
  title,
  desc,
  align = "center",
  dark = false,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  desc?: React.ReactNode;
  align?: "center" | "left";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
        className,
      )}
    >
      {eyebrow && (
        <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">{eyebrow}</div>
      )}
      <h2
        className={cn(
          "h-display mt-3 text-[34px] sm:text-[46px]",
          dark ? "text-white" : "text-[var(--color-ink)]",
        )}
      >
        {title}
      </h2>
      {desc && (
        <p
          className={cn(
            "mt-4 text-[18px] leading-[1.6]",
            dark ? "text-white/55" : "text-[var(--color-ink-3)]",
          )}
        >
          {desc}
        </p>
      )}
    </div>
  );
}

/** Parallax-on-scroll wrapper (subtle translateY based on viewport position) */
export function Parallax({
  children,
  speed = 0.12,
  className,
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [y, setY] = React.useState(0);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - window.innerHeight / 2;
        setY(-center * speed);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [speed]);

  return (
    <div ref={ref} className={className} style={{ transform: `translate3d(0,${y}px,0)` }}>
      {children}
    </div>
  );
}

/** Marquee row (infinite scroll) */
export function Marquee({
  children,
  reverse = false,
  className,
}: {
  children: React.ReactNode;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("group flex overflow-hidden", className)}>
      <div
        className="flex shrink-0 items-center gap-6 pr-6"
        style={{
          animation: `marquee 36s linear infinite`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {children}
        {children}
      </div>
    </div>
  );
}

/** Bento grid tile */
export function Bento({
  className,
  children,
  dark = false,
}: {
  className?: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[24px] border transition-all duration-500 [transition-timing-function:var(--ease-apple)]",
        dark
          ? "border-white/10 bg-[var(--color-ink)]"
          : "border-[var(--color-line-2)] bg-white hover:shadow-[var(--shadow-lg)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A floating, tilted device/image card (Stan-style) */
export function FloatCard({
  src,
  alt = "",
  width,
  height,
  className,
  tilt = 0,
  float = true,
  delay = 0,
}: {
  src: string;
  alt?: string;
  width: number;
  height: number;
  className?: string;
  tilt?: number;
  float?: boolean;
  delay?: number;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[20px] border border-black/[0.06] bg-white shadow-[var(--shadow-xl)]",
        float && "animate-float",
        className,
      )}
      style={{ transform: `rotate(${tilt}deg)`, animationDelay: `${delay}s` }}
    >
      <Image src={src} alt={alt} width={width} height={height} className="h-full w-full object-cover" />
    </div>
  );
}

/** Stat counter card */
export function StatBig({ value, label, dark = false }: { value: string; label: string; dark?: boolean }) {
  return (
    <div>
      <div className={cn("h-display text-[40px] font-bold sm:text-[52px]", dark ? "text-white" : "text-[var(--color-ink)]")}>
        {value}
      </div>
      <div className={cn("mt-1 text-[14.5px]", dark ? "text-white/50" : "text-[var(--color-ink-4)]")}>{label}</div>
    </div>
  );
}

/** Tilt-on-hover 3D card (pointer-reactive) */
export function TiltCard({
  children,
  className,
  max = 8,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [t, setT] = React.useState({ rx: 0, ry: 0 });

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setT({ rx: -py * max, ry: px * max });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setT({ rx: 0, ry: 0 })}
      className={cn("transition-transform duration-200 [transform-style:preserve-3d] [will-change:transform]", className)}
      style={{ transform: `perspective(1000px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)` }}
    >
      {children}
    </div>
  );
}

/** Gradient mesh glow blob (decorative) */
export function Glow({
  className,
  color = "var(--color-accent)",
  opacity = 0.14,
}: {
  className?: string;
  color?: string;
  opacity?: number;
}) {
  return (
    <div
      className={cn("pointer-events-none absolute rounded-full blur-3xl", className)}
      style={{
        background: `radial-gradient(circle, color-mix(in srgb, ${color} ${opacity * 100}%, transparent), transparent 65%)`,
      }}
    />
  );
}
