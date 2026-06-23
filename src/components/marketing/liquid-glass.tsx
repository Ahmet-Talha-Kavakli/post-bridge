"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Liquid-glass surface — frosted blur + saturation + SVG displacement ripple
 *  + inner highlight ring. Postly-themed (neutral, no neon).
 *  Adapted from the 21st.dev "liquid glass" technique. */
export function LiquidGlass({
  children,
  className,
  radius = 18,
}: {
  children: React.ReactNode;
  className?: string;
  radius?: number;
}) {
  const id = React.useId().replace(/:/g, "");
  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={{ borderRadius: radius }}
    >
      {/* SVG displacement filter for the liquid ripple */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden>
        <defs>
          <filter id={`lg-${id}`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise">
              <animate attributeName="baseFrequency" dur="22s" values="0.012 0.018;0.016 0.012;0.012 0.018" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* frosted glass layer (displaced) */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          borderRadius: radius,
          background: "rgba(255,255,255,0.62)",
          backdropFilter: "blur(18px) saturate(180%)",
          WebkitBackdropFilter: "blur(18px) saturate(180%)",
          filter: `url(#lg-${id})`,
        }}
      />
      {/* clean tint over the displaced layer so text stays crisp */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          borderRadius: radius,
          background: "linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0.12))",
        }}
      />
      {/* inner highlight ring */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          borderRadius: radius,
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.7), inset 0 0 0 1px rgba(255,255,255,0.25), 0 8px 30px rgba(0,0,0,0.06)",
        }}
      />
      {children}
    </div>
  );
}
