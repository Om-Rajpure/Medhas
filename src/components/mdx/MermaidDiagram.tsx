"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLearningMode } from "@/components/mdx/LearningModeContext";

export function MermaidDiagram({
  chart,
  caption,
}: {
  chart: string;
  caption: string;
}) {
  const rawId = useId();
  const safeId = `medhas-mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hostRef = useRef<HTMLDivElement>(null);
  const renderedChartRef = useRef<string | null>(null);
  const [failed, setFailed] = useState(false);
  const { mode } = useLearningMode();

  useEffect(() => {
    let active = true;

    async function renderDiagram() {
      const host = hostRef.current;
      if (!host) return;
      if (host.closest("[data-mode-section][aria-hidden='true']")) {
        return;
      }
      if (renderedChartRef.current === chart) {
        return;
      }

      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: {
            primaryColor: "#FDF1E8",
            primaryBorderColor: "#C65D25",
            primaryTextColor: "#202020",
            lineColor: "#716A63",
            secondaryColor: "#E8F1FA",
            tertiaryColor: "#FAF8F5",
            fontFamily: "Manrope, system-ui, sans-serif",
          },
        });

        const { svg } = await mermaid.render(safeId, chart.trim());
        if (!active || !hostRef.current) return;

        // Parse SVG safely into DOM nodes instead of innerHTML string injection
        const parser = new DOMParser();
        const doc = parser.parseFromString(svg, "image/svg+xml");
        const svgEl = doc.documentElement;
        if (svgEl && svgEl.nodeName.toLowerCase() === "svg") {
          svgEl.setAttribute("class", "mx-auto h-auto max-w-full");
          hostRef.current.replaceChildren(document.importNode(svgEl, true));
          renderedChartRef.current = chart;
        } else {
          setFailed(true);
        }
      } catch {
        if (active) {
          setFailed(true);
        }
      }
    }

    renderDiagram();
    return () => {
      active = false;
    };
  }, [chart, safeId, mode]);

  return (
    <figure className="my-5 min-w-0 max-w-full overflow-hidden rounded-2xl border border-border-warm bg-surface p-3.5 sm:p-4">
      <div className="min-w-0 max-w-full overflow-x-auto">
        {failed ? (
          <pre className="rounded-xl bg-canvas p-3 font-mono text-xs text-ink-muted">
            {chart.trim()}
          </pre>
        ) : (
          <div ref={hostRef} className="min-h-28 text-center text-xs text-ink-muted">
            Loading diagram...
          </div>
        )}
      </div>
      <figcaption className="mt-3 border-t border-border-warm/70 pt-2.5 text-xs text-ink-muted">
        <span className="font-semibold text-ink">Diagram: </span>
        {caption}
      </figcaption>
    </figure>
  );
}
