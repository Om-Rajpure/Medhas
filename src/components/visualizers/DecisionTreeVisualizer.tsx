"use client";

import { useState } from "react";
import { GitFork } from "lucide-react";
import { cn } from "@/lib/utils";

const DEPTH_CONFIG = {
  1: {
    trainAcc: "78%",
    valAcc: "77%",
    regime: "Underfitting risk — tree too shallow",
    summary: "Splits once on study_hours <= 4.5. Captures only the coarse boundary.",
  },
  2: {
    trainAcc: "89%",
    valAcc: "88%",
    regime: "Balanced generalization",
    summary: "Adds practice_score split on each branch. Clean, interpretable decision regions.",
  },
  3: {
    trainAcc: "98%",
    valAcc: "74%",
    regime: "Overfitting — memorizing training noise",
    summary: "Creates tiny leaves fitting rare outliers; validation accuracy drops sharply.",
  },
} as const;

export function DecisionTreeVisualizer() {
  const [maxDepth, setMaxDepth] = useState<1 | 2 | 3>(2);
  const info = DEPTH_CONFIG[maxDepth];

  return (
    <section
      aria-label="Interactive Decision Tree Depth Visualizer"
      className="my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-purple-soft text-accent-purple">
            <GitFork className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-ink">Decision Tree Depth &amp; Bias-Variance</h3>
            <p className="text-xs text-ink-muted">Explore how max_depth affects tree splits &amp; overfitting</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Select max_depth">
        {([1, 2, 3] as const).map((depth) => (
          <button
            key={depth}
            type="button"
            onClick={() => setMaxDepth(depth)}
            className={cn(
              "min-h-10 rounded-xl border px-4 py-2 font-mono text-xs font-bold transition-colors",
              maxDepth === depth
                ? "border-brand-orange bg-brand-orange text-white"
                : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
            )}
          >
            max_depth = {depth}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border-warm bg-canvas p-3">
          <span className="block text-[11px] font-semibold text-ink-muted uppercase">Train Accuracy</span>
          <span className="font-mono text-lg font-bold text-ink">{info.trainAcc}</span>
        </div>
        <div className="rounded-xl border border-border-warm bg-canvas p-3">
          <span className="block text-[11px] font-semibold text-ink-muted uppercase">Validation Accuracy</span>
          <span
            className={cn(
              "font-mono text-lg font-bold",
              maxDepth === 2 ? "text-accent-green" : maxDepth === 3 ? "text-accent-red" : "text-accent-amber",
            )}
          >
            {info.valAcc}
          </span>
        </div>
        <div className="col-span-2 rounded-xl border border-border-warm bg-canvas p-3 sm:col-span-1">
          <span className="block text-[11px] font-semibold text-ink-muted uppercase">Fit Regime</span>
          <span className="text-xs font-bold text-ink">{info.regime}</span>
        </div>
      </div>

      {/* Tree Node Hierarchy */}
      <div className="mt-4 space-y-2 rounded-xl border border-border-warm bg-canvas p-4 font-mono text-xs">
        <div className="rounded-lg border border-brand-orange/40 bg-brand-orange-tint/60 p-2.5 text-ink">
          <span className="font-bold">Root (Depth 0):</span> study_hours &lt;= 4.5? · Gini = 0.48 · samples = 100
        </div>

        <div className="grid gap-2 pl-3 sm:grid-cols-2 sm:pl-6">
          <div className="rounded-lg border border-accent-blue/30 bg-surface p-2.5">
            <span className="font-bold text-accent-blue">True Branch:</span>{" "}
            {maxDepth === 1 ? "Leaf -> Review (72%)" : "practice_score <= 65?"}
            {maxDepth >= 2 && (
              <div className="mt-1.5 space-y-1 border-l-2 border-border-warm pl-2 text-[11px] text-ink-muted">
                <div>&bull; Yes: {maxDepth === 3 ? "Leaf -> Review (95%, n=38)" : "Leaf -> Review (88%)"}</div>
                <div>&bull; No: {maxDepth === 3 ? "Split on attendance <= 70 (n=12)" : "Leaf -> Pass (74%)"}</div>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-accent-green/30 bg-surface p-2.5">
            <span className="font-bold text-accent-green">False Branch:</span>{" "}
            {maxDepth === 1 ? "Leaf -> Pass (84%)" : "quiz_attempts >= 3?"}
            {maxDepth >= 2 && (
              <div className="mt-1.5 space-y-1 border-l-2 border-border-warm pl-2 text-[11px] text-ink-muted">
                <div>&bull; Yes: Leaf -&gt; Pass (93%)</div>
                <div>&bull; No: {maxDepth === 3 ? "Split on lab_done == True (n=7)" : "Leaf -> Review (76%)"}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs font-medium text-ink-muted">{info.summary}</p>
    </section>
  );
}
