"use client";

import * as React from "react";

/** Dependency-free, deterministic SVG area chart. Always renders (no ResizeObserver). */
export function AreaChartMini({
  data,
  height = 256,
  stroke = "var(--color-accent)",
}: {
  data: { day: string; value: number }[];
  height?: number;
  stroke?: string;
}) {
  const id = React.useId();
  const W = 800;
  const H = height;
  const padX = 8;
  const padTop = 16;
  const padBottom = 28;
  const max = Math.max(...data.map((d) => d.value)) * 1.08;
  const min = Math.min(...data.map((d) => d.value)) * 0.85;
  const innerW = W - padX * 2;
  const innerH = H - padTop - padBottom;

  const pts = data.map((d, i) => {
    const x = padX + (i / (data.length - 1)) * innerW;
    const y = padTop + innerH - ((d.value - min) / (max - min)) * innerH;
    return { x, y, d };
  });

  // smooth path
  const line = pts
    .map((p, i) => {
      if (i === 0) return `M ${p.x},${p.y}`;
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
    })
    .join(" ");
  const area = `${line} L ${pts[pts.length - 1].x},${padTop + innerH} L ${pts[0].x},${padTop + innerH} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height={H}
      preserveAspectRatio="none"
      className="overflow-visible"
    >
      <defs>
        <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.18" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* horizontal gridlines */}
      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          x1={padX}
          x2={W - padX}
          y1={padTop + innerH * g}
          y2={padTop + innerH * g}
          stroke="var(--color-line-2)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}

      <path d={area} fill={`url(#fill-${id})`} />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* end dot */}
      <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="4" fill={stroke} vectorEffect="non-scaling-stroke" />

      {/* x labels (every other) */}
      {pts.map((p, i) =>
        i % 2 === 0 ? (
          <text
            key={i}
            x={p.x}
            y={H - 8}
            textAnchor="middle"
            fontSize="11"
            fill="var(--color-ink-4)"
          >
            {p.d.day.split(" ")[0]}
          </text>
        ) : null,
      )}
    </svg>
  );
}
