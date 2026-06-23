import * as React from "react";
import ICONS from "./brand-icons.json";

/* Official, exact brand marks (paths from simple-icons + LinkedIn official).
   Two modes:
   - "glyph": monochrome mark in the real brand color (transparent bg)
   - "tile":  white mark on a brand-colored rounded tile (Buffer/Stan style)
   Instagram uses its real gradient in tile mode. */

export type PlatformKey =
  | "instagram"
  | "tiktok"
  | "x"
  | "linkedin"
  | "youtube"
  | "facebook"
  | "pinterest"
  | "threads"
  | "bluesky";

type Brand = { title: string; hex: string; path: string };
const DATA = ICONS as Record<PlatformKey, Brand>;

export const PLATFORM_META: Record<PlatformKey, { name: string; color: string }> = {
  instagram: { name: "Instagram", color: "#E1306C" },
  tiktok: { name: "TikTok", color: "#000000" },
  x: { name: "X", color: "#000000" },
  linkedin: { name: "LinkedIn", color: "#0A66C2" },
  youtube: { name: "YouTube", color: "#FF0000" },
  facebook: { name: "Facebook", color: "#0866FF" },
  pinterest: { name: "Pinterest", color: "#BD081C" },
  threads: { name: "Threads", color: "#000000" },
  bluesky: { name: "Bluesky", color: "#1185FE" },
};

// Tile background per brand (Instagram = gradient)
const TILE_BG: Record<PlatformKey, string> = {
  instagram: "#0a0a0a", // overridden by gradient
  tiktok: "#000000",
  x: "#000000",
  linkedin: "#0A66C2",
  youtube: "#FF0000",
  facebook: "#0866FF",
  pinterest: "#BD081C",
  threads: "#000000",
  bluesky: "#1185FE",
};

export function PlatformLogo({
  platform,
  size = 24,
  variant = "tile",
  className,
  radius,
}: {
  platform: PlatformKey;
  size?: number;
  variant?: "tile" | "glyph";
  className?: string;
  radius?: number;
}) {
  const brand = DATA[platform];
  const gid = React.useId();
  const r = radius ?? Math.round(size * 0.26);

  if (variant === "glyph") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className={className}
        role="img"
        aria-label={brand.title}
      >
        <path d={brand.path} fill={`#${brand.hex}`} />
      </svg>
    );
  }

  // tile
  const pad = size * 0.22;
  const inner = size - pad * 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      role="img"
      aria-label={brand.title}
    >
      {platform === "instagram" ? (
        <>
          <defs>
            <radialGradient id={`ig-${gid}`} cx="28%" cy="100%" r="120%">
              <stop offset="0%" stopColor="#FFD600" />
              <stop offset="10%" stopColor="#FFD600" />
              <stop offset="30%" stopColor="#FF7A00" />
              <stop offset="55%" stopColor="#FF0069" />
              <stop offset="78%" stopColor="#D300C5" />
              <stop offset="100%" stopColor="#7638FA" />
            </radialGradient>
            <linearGradient id={`igb-${gid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3771C8" />
              <stop offset="12%" stopColor="#3771C8" />
              <stop offset="100%" stopColor="#3771C8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width={size} height={size} rx={r} fill={`url(#ig-${gid})`} />
          <rect width={size} height={size} rx={r} fill={`url(#igb-${gid})`} />
        </>
      ) : (
        <rect width={size} height={size} rx={r} fill={TILE_BG[platform]} />
      )}
      <g transform={`translate(${pad} ${pad}) scale(${inner / 24})`}>
        <path d={brand.path} fill="#ffffff" />
      </g>
    </svg>
  );
}

// individual exports kept for compatibility
export const InstagramLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="instagram" {...p} />;
export const TikTokLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="tiktok" {...p} />;
export const XLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="x" {...p} />;
export const LinkedInLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="linkedin" {...p} />;
export const YouTubeLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="youtube" {...p} />;
export const FacebookLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="facebook" {...p} />;
export const PinterestLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="pinterest" {...p} />;
export const ThreadsLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="threads" {...p} />;
export const BlueskyLogo = (p: Omit<Parameters<typeof PlatformLogo>[0], "platform">) => <PlatformLogo platform="bluesky" {...p} />;

export const ALL_PLATFORMS: PlatformKey[] = [
  "instagram", "tiktok", "youtube", "x", "linkedin", "facebook", "pinterest", "threads", "bluesky",
];
