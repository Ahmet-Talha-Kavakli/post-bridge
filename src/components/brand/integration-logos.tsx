import * as React from "react";
import ICONS from "./integration-icons.json";

export type IntegrationKey =
  | "zapier" | "make" | "figma" | "unsplash" | "googledrive" | "dropbox"
  | "notion" | "wordpress" | "shopify" | "anthropic" | "bitly" | "airtable"
  | "giphy" | "discord" | "gemini" | "slack" | "canva" | "openai";

type Brand = { title: string; hex: string; path: string };
const DATA = ICONS as Record<IntegrationKey, Brand>;

/** Real brand glyph on a soft tinted tile (brand color at low alpha). */
export function IntegrationLogo({
  brand,
  size = 44,
  className,
}: {
  brand: IntegrationKey;
  size?: number;
  className?: string;
}) {
  const b = DATA[brand];
  const r = Math.round(size * 0.26);
  const pad = size * 0.24;
  const inner = size - pad * 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className} role="img" aria-label={b.title}>
      <rect width={size} height={size} rx={r} fill={`#${b.hex}`} opacity={0.1} />
      <g transform={`translate(${pad} ${pad}) scale(${inner / 24})`}>
        <path d={b.path} fill={`#${b.hex}`} />
      </g>
    </svg>
  );
}

export function brandTitle(brand: IntegrationKey) {
  return DATA[brand].title;
}
