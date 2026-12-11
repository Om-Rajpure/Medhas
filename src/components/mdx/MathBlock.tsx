"use client";

import { useEffect, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export function MathBlock({
  formula,
  caption,
  display = true,
}: {
  formula: string;
  caption?: string;
  display?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      katex.render(formula, el, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
        maxExpand: 200,
      });
    } catch {
      el.textContent = formula;
    }
  }, [formula, display]);

  return (
    <figure className="my-5 rounded-2xl border border-border-warm bg-surface p-4">
      <div
        ref={containerRef}
        className="overflow-x-auto py-1 text-center text-ink"
        aria-label={caption ?? `Mathematical formula: ${formula}`}
      >
        <span className="font-mono text-sm text-ink-muted">{formula}</span>
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-xs text-ink-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
