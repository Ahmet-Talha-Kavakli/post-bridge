"use client";

import * as React from "react";
import { CodeBlock, Code } from "./code-block";
import { cn } from "@/lib/utils";

const METHOD_STYLES: Record<string, string> = {
  GET: "bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent-ink)] border-[color-mix(in_srgb,var(--color-accent)_24%,white)]",
  POST: "bg-[#e7f7ee] text-[#0a7d3e] border-[#bfe8cf]",
  PUT: "bg-[#fdf3e2] text-[#9a6212] border-[#f2dcb0]",
  DELETE: "bg-[#fdecec] text-[#c0322b] border-[#f4c9c6]",
};

export type Param = {
  name: string;
  type: string;
  required?: boolean;
  desc: string;
};

/** A single REST endpoint reference: method+path, params, curl, sample response. */
export function EndpointCard({
  method,
  path,
  title,
  desc,
  params,
  paramsLabel = "Parametreler",
  curl,
  response,
  responseLabel = "200 OK",
  children,
}: {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  title: string;
  desc?: string;
  params?: Param[];
  paramsLabel?: string;
  curl: string;
  response: string;
  responseLabel?: string;
  children?: React.ReactNode;
}) {
  const id = path
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

  return (
    <section
      id={id}
      className="scroll-mt-28 overflow-hidden rounded-[20px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xs)]"
    >
      {/* header */}
      <div className="border-b border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "inline-flex items-center rounded-[7px] border px-2.5 py-1 font-mono text-[12px] font-bold tracking-wide",
              METHOD_STYLES[method],
            )}
          >
            {method}
          </span>
          <code className="font-mono text-[14px] font-semibold text-[var(--color-ink)]">
            {path}
          </code>
        </div>
        <h3 className="mt-3 text-[17px] font-bold text-[var(--color-ink)]">{title}</h3>
        {desc && (
          <p className="mt-1 text-[14.5px] leading-[1.55] text-[var(--color-ink-3)]">{desc}</p>
        )}
      </div>

      <div className="space-y-6 px-5 py-5 sm:px-6 sm:py-6">
        {children}

        {params && params.length > 0 && (
          <div>
            <div className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-4)]">
              {paramsLabel}
            </div>
            <div className="overflow-hidden rounded-[12px] border border-[var(--color-line-2)]">
              <table className="w-full border-collapse text-left text-[14px]">
                <thead>
                  <tr className="bg-[var(--color-fill-2)] text-[12.5px] uppercase tracking-[0.04em] text-[var(--color-ink-4)]">
                    <th className="px-4 py-2.5 font-semibold">Alan</th>
                    <th className="px-4 py-2.5 font-semibold">Tip</th>
                    <th className="px-4 py-2.5 font-semibold">Açıklama</th>
                  </tr>
                </thead>
                <tbody>
                  {params.map((p) => (
                    <tr
                      key={p.name}
                      className="border-t border-[var(--color-line-2)] align-top"
                    >
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <Code>{p.name}</Code>
                        {p.required ? (
                          <span className="ml-1.5 text-[11px] font-semibold text-[#c0322b]">
                            zorunlu
                          </span>
                        ) : (
                          <span className="ml-1.5 text-[11px] text-[var(--color-ink-4)]">
                            opsiyonel
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px] text-[var(--color-ink-3)]">
                        {p.type}
                      </td>
                      <td className="px-4 py-2.5 text-[var(--color-ink-2)]">{p.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div>
          <div className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-4)]">
            Örnek istek
          </div>
          <CodeBlock code={curl} lang="bash" title="curl" />
        </div>

        <div>
          <div className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-4)]">
            Örnek yanıt · {responseLabel}
          </div>
          <CodeBlock code={response} lang="json" title="response.json" />
        </div>
      </div>
    </section>
  );
}
