"use client";

import * as React from "react";
import { Check, Copy } from "@phosphor-icons/react";

/* Minimal, safe markdown renderer tuned to look like claude.ai output.
   Supports: # headings, **bold**, *italic*, `inline code`, ```code blocks```,
   - / * bullet lists, 1. ordered lists, > quotes, --- rules, links, tables. */

function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[#1d1d1f]">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2">
        <span className="text-[12px] font-medium text-white/50">{lang || "kod"}</span>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-[12px] font-medium text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Kopyalandı" : "Kopyala"}
        </button>
      </div>
      <pre className="overflow-x-auto px-3.5 py-3 scroll-clean">
        <code className="font-mono text-[13px] leading-[1.6] text-[#e6e6e6]">{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string, keyBase: string): React.ReactNode[] {
  // order matters: code, bold, italic, link
  const nodes: React.ReactNode[] = [];
  const regex = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("`")) {
      nodes.push(
        <code key={key} className="rounded-[5px] bg-[var(--ds-bg-subtle)] px-1.5 py-0.5 font-mono text-[0.86em] text-[var(--ds-text)]">
          {tok.slice(1, -1)}
        </code>,
      );
    } else if (tok.startsWith("**")) {
      nodes.push(<strong key={key} className="font-semibold text-[var(--ds-text)]">{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("*")) {
      nodes.push(<em key={key}>{tok.slice(1, -1)}</em>);
    } else if (tok.startsWith("[")) {
      const mm = /\[([^\]]+)\]\(([^)]+)\)/.exec(tok);
      if (mm) nodes.push(<a key={key} href={mm[2]} className="text-[var(--color-accent-ink)] underline underline-offset-2">{mm[1]}</a>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function Markdown({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // code fence
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        buf.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(<CodeBlock key={key++} code={buf.join("\n")} lang={lang} />);
      continue;
    }

    // heading
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const cls = level === 1 ? "text-[20px] mt-5 mb-2" : level === 2 ? "text-[17px] mt-4 mb-1.5" : "text-[15px] mt-3 mb-1";
      blocks.push(
        <p key={key++} className={`font-semibold tracking-[-0.01em] text-[var(--ds-text)] ${cls}`}>
          {renderInline(h[2], `h${key}`)}
        </p>,
      );
      i++;
      continue;
    }

    // table: a line with pipes followed by a separator row |---|---|
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]*\|[\s:|-]*$/.test(lines[i + 1]) && lines[i + 1].includes("-")) {
      const parseRow = (r: string) =>
        r.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
      const header = parseRow(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={key++} className="my-3 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)]">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="bg-[var(--ds-bg-subtle)]">
                {header.map((c, j) => (
                  <th key={j} className="border-b border-[var(--ds-border-faint)] px-3.5 py-2 text-left font-semibold text-[var(--ds-text)]">
                    {renderInline(c, `th${key}-${j}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className={ri < rows.length - 1 ? "border-b border-[var(--ds-border-faint)]" : ""}>
                  {row.map((c, ci) => (
                    <td key={ci} className="px-3.5 py-2 text-[var(--ds-text-2)]">
                      {renderInline(c, `td${key}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // horizontal rule
    if (/^---+$/.test(line.trim())) {
      blocks.push(<div key={key++} className="my-4 h-px bg-[var(--ds-border-faint)]" />);
      i++;
      continue;
    }

    // quote
    if (line.trim().startsWith(">")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        buf.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote key={key++} className="my-3 border-l-[3px] border-[var(--ds-border-strong)] pl-4 text-[var(--ds-text-2)]">
          {renderInline(buf.join(" "), `q${key}`)}
        </blockquote>,
      );
      continue;
    }

    // bullet list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={key++} className="my-2.5 space-y-1.5 pl-1">
          {items.map((it, j) => (
            <li key={j} className="flex gap-2.5 text-[var(--ds-text-2)]">
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--ds-text-4)]" />
              <span className="flex-1">{renderInline(it, `li${key}-${j}`)}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={key++} className="my-2.5 space-y-1.5">
          {items.map((it, j) => (
            <li key={j} className="flex gap-2.5 text-[var(--ds-text-2)]">
              <span className="text-[13px] font-semibold text-[var(--color-accent-ink)]">{j + 1}.</span>
              <span className="flex-1">{renderInline(it, `ol${key}-${j}`)}</span>
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // blank line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // paragraph (gather consecutive non-empty non-special lines)
    const para: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">")
    ) {
      para.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={key++} className="my-2 leading-[1.7] text-[var(--ds-text-2)]">
        {renderInline(para.join(" "), `p${key}`)}
      </p>,
    );
  }

  return <div className="text-[15px]">{blocks}</div>;
}
