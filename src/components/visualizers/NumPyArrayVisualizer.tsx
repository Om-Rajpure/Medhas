"use client";

import { useState } from "react";
import { Grid3X3 } from "lucide-react";
import { cn } from "@/lib/utils";

const MATRIX: number[][] = [
  [10, 20, 30, 40],
  [50, 60, 70, 80],
  [90, 100, 110, 120],
];

type Mode = "slicing" | "broadcast";

export function NumPyArrayVisualizer() {
  const [mode, setMode] = useState<Mode>("slicing");
  const [rowStart, setRowStart] = useState(0);
  const [rowEnd, setRowEnd] = useState(2);
  const [colStart, setColStart] = useState(1);
  const [colEnd, setColEnd] = useState(3);
  const [scalarAdd, setScalarAdd] = useState(5);

  const selectedRows = Math.max(0, rowEnd - rowStart);
  const selectedCols = Math.max(0, colEnd - colStart);

  return (
    <section
      aria-label="Interactive NumPy Array Visualizer"
      className="my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-blue-soft text-accent-blue">
            <Grid3X3 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-ink">NumPy Array &amp; Slicing Explorer</h3>
            <p className="text-xs text-ink-muted">Interactive shape &amp; broadcasting simulation</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          {(["slicing", "broadcast"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold capitalize transition-colors",
                mode === m
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink",
              )}
            >
              {m === "slicing" ? "2D Slicing" : "Broadcasting"}
            </button>
          ))}
        </div>
      </div>

      {mode === "slicing" ? (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="rounded-xl border border-border-warm bg-canvas p-2.5 text-xs">
              <span className="font-semibold text-ink-muted">row_start: {rowStart}</span>
              <input
                type="range"
                min={0}
                max={2}
                value={rowStart}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setRowStart(val);
                  if (val >= rowEnd) setRowEnd(val + 1);
                }}
                className="mt-1.5 w-full accent-[#C65D25]"
              />
            </label>
            <label className="rounded-xl border border-border-warm bg-canvas p-2.5 text-xs">
              <span className="font-semibold text-ink-muted">row_stop: {rowEnd}</span>
              <input
                type="range"
                min={1}
                max={3}
                value={rowEnd}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setRowEnd(val);
                  if (val <= rowStart) setRowStart(val - 1);
                }}
                className="mt-1.5 w-full accent-[#C65D25]"
              />
            </label>
            <label className="rounded-xl border border-border-warm bg-canvas p-2.5 text-xs">
              <span className="font-semibold text-ink-muted">col_start: {colStart}</span>
              <input
                type="range"
                min={0}
                max={3}
                value={colStart}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setColStart(val);
                  if (val >= colEnd) setColEnd(val + 1);
                }}
                className="mt-1.5 w-full accent-[#C65D25]"
              />
            </label>
            <label className="rounded-xl border border-border-warm bg-canvas p-2.5 text-xs">
              <span className="font-semibold text-ink-muted">col_stop: {colEnd}</span>
              <input
                type="range"
                min={1}
                max={4}
                value={colEnd}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setColEnd(val);
                  if (val <= colStart) setColStart(val - 1);
                }}
                className="mt-1.5 w-full accent-[#C65D25]"
              />
            </label>
          </div>

          <div className="rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-white">
            <code>
              slice_view = arr[{rowStart}:{rowEnd}, {colStart}:{colEnd}]{" "}
              <span className="text-brand-orange-soft">
                # shape=({selectedRows}, {selectedCols}), ndim=2
              </span>
            </code>
          </div>

          <div className="overflow-x-auto">
            <div className="inline-grid grid-cols-4 gap-2 rounded-xl border border-border-warm bg-canvas p-3">
              {MATRIX.map((row, r) =>
                row.map((cell, c) => {
                  const selected = r >= rowStart && r < rowEnd && c >= colStart && c < colEnd;
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={cn(
                        "flex h-12 w-16 flex-col items-center justify-center rounded-lg border font-mono text-xs transition-colors",
                        selected
                          ? "border-brand-orange bg-brand-orange-tint font-bold text-brand-orange"
                          : "border-border-warm bg-surface text-ink-muted",
                      )}
                    >
                      <span>{cell}</span>
                      <span className="text-[10px] opacity-70">
                        [{r},{c}]
                      </span>
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <label className="block max-w-xs rounded-xl border border-border-warm bg-canvas p-3 text-xs">
            <span className="font-semibold text-ink">
              Broadcast scalar offset: <span className="font-mono text-brand-orange">+{scalarAdd}</span>
            </span>
            <input
              type="range"
              min={-20}
              max={50}
              step={5}
              value={scalarAdd}
              onChange={(e) => setScalarAdd(Number(e.target.value))}
              className="mt-2 w-full accent-[#C65D25]"
            />
          </label>

          <div className="rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-white">
            <code>
              result = arr + ({scalarAdd}){" "}
              <span className="text-brand-orange-soft"># (3, 4) + () -&gt; (3, 4)</span>
            </code>
          </div>

          <div className="overflow-x-auto">
            <div className="inline-grid grid-cols-4 gap-2 rounded-xl border border-accent-blue/30 bg-accent-blue-soft/35 p-3">
              {MATRIX.map((row, r) =>
                row.map((cell, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="flex h-12 w-16 flex-col items-center justify-center rounded-lg border border-accent-blue/25 bg-surface font-mono text-xs font-bold text-ink"
                  >
                    <span>{cell + scalarAdd}</span>
                    <span className="text-[10px] font-normal text-ink-muted">
                      {cell}
                      {scalarAdd >= 0 ? `+${scalarAdd}` : scalarAdd}
                    </span>
                  </div>
                )),
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
