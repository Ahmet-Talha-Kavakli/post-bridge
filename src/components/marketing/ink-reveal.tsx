"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Ink-reveal heading — text bleeds in word-by-word with a soft blur+rise
 *  as it enters the viewport. Postly-themed (no neon).
 *  Adapted from the 21st.dev "ink reveal" idea. */
export function InkReveal({
  text,
  className,
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  as?: React.ElementType;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(" ");
  return (
    <Tag ref={ref} className={cn("inline-block", className)}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span
            className="inline-block"
            style={{
              transition: "opacity 0.7s var(--ease-out-apple), transform 0.7s var(--ease-out-apple), filter 0.7s var(--ease-out-apple)",
              transitionDelay: `${i * 70}ms`,
              opacity: shown ? 1 : 0,
              transform: shown ? "translateY(0)" : "translateY(0.5em)",
              filter: shown ? "blur(0)" : "blur(8px)",
            }}
          >
            {w}
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
