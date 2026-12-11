"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

type LoopPresetKey = "range_basic" | "range_step" | "enumerate";

interface TraceFrame {
  step: number;
  line: number;
  variables: Record<string, string | number>;
  output: string[];
  note: string;
}

const PRESETS: Record<
  LoopPresetKey,
  { label: string; code: string[]; frames: TraceFrame[] }
> = {
  range_basic: {
    label: "for i in range(4)",
    code: ["total = 0", "for i in range(4):", "    total += i", "    print(i, total)"],
    frames: [
      { step: 0, line: 0, variables: { total: 0, i: "-" }, output: [], note: "Initialize total = 0 before loop starts." },
      { step: 1, line: 2, variables: { total: 0, i: 0 }, output: ["0 0"], note: "Iteration 1: i = 0, total becomes 0 + 0 = 0." },
      { step: 2, line: 2, variables: { total: 1, i: 1 }, output: ["0 0", "1 1"], note: "Iteration 2: i = 1, total becomes 0 + 1 = 1." },
      { step: 3, line: 2, variables: { total: 3, i: 2 }, output: ["0 0", "1 1", "2 3"], note: "Iteration 3: i = 2, total becomes 1 + 2 = 3." },
      { step: 4, line: 2, variables: { total: 6, i: 3 }, output: ["0 0", "1 1", "2 3", "3 6"], note: "Iteration 4: i = 3, total becomes 3 + 3 = 6. Stop value 4 is excluded." },
    ],
  },
  range_step: {
    label: "range(2, 9, 2)",
    code: ["for n in range(2, 9, 2):", "    sq = n * n", "    print(n, sq)"],
    frames: [
      { step: 0, line: 0, variables: { n: "-", sq: "-" }, output: [], note: "range(2, 9, 2) prepares values starting at 2, stepping by 2, stopping before 9." },
      { step: 1, line: 1, variables: { n: 2, sq: 4 }, output: ["2 4"], note: "Iteration 1: n = 2, sq = 4." },
      { step: 2, line: 1, variables: { n: 4, sq: 16 }, output: ["2 4", "4 16"], note: "Iteration 2: n = 4, sq = 16." },
      { step: 3, line: 1, variables: { n: 6, sq: 36 }, output: ["2 4", "4 16", "6 36"], note: "Iteration 3: n = 6, sq = 36." },
      { step: 4, line: 1, variables: { n: 8, sq: 64 }, output: ["2 4", "4 16", "6 36", "8 64"], note: "Iteration 4: n = 8, sq = 64. Next value 10 >= 9 so loop ends." },
    ],
  },
  enumerate: {
    label: "enumerate(topics)",
    code: [
      'topics = ["SQL", "Python", "ML"]',
      "for idx, topic in enumerate(topics, start=1):",
      '    print(f"{idx}. {topic}")',
    ],
    frames: [
      { step: 0, line: 0, variables: { idx: "-", topic: "-" }, output: [], note: "List `topics` has 3 elements." },
      { step: 1, line: 2, variables: { idx: 1, topic: '"SQL"' }, output: ["1. SQL"], note: "enumerate yields (1, 'SQL')." },
      { step: 2, line: 2, variables: { idx: 2, topic: '"Python"' }, output: ["1. SQL", "2. Python"], note: "enumerate yields (2, 'Python')." },
      { step: 3, line: 2, variables: { idx: 3, topic: '"ML"' }, output: ["1. SQL", "2. Python", "3. ML"], note: "enumerate yields (3, 'ML') and finishes." },
    ],
  },
};

export function PythonLoopVisualizer() {
  const [presetKey, setPresetKey] = useState<LoopPresetKey>("range_basic");
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const preset = PRESETS[presetKey];
  const frame = useMemo(() => preset.frames[stepIdx] ?? preset.frames[0]!, [preset, stepIdx]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= preset.frames.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => clearInterval(timer);
  }, [playing, preset.frames.length]);

  const handlePresetChange = (key: LoopPresetKey) => {
    setPlaying(false);
    setPresetKey(key);
    setStepIdx(0);
  };

  return (
    <section
      aria-label="Interactive Python Loop Visualizer"
      className="my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-orange-tint text-brand-orange">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-ink">Python Loop Execution Tracer</h3>
            <p className="text-xs text-ink-muted">Interactive trace simulation · No server execution</p>
          </div>
        </div>
        <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ink">
          Step {stepIdx} / {preset.frames.length - 1}
        </span>
      </div>

      {/* Preset Tabs */}
      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(PRESETS) as LoopPresetKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handlePresetChange(key)}
            className={cn(
              "min-h-10 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors",
              presetKey === key
                ? "border-brand-orange bg-brand-orange text-white"
                : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
            )}
          >
            {PRESETS[key].label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setStepIdx((s) => Math.max(0, s - 1));
          }}
          disabled={stepIdx === 0}
          aria-label="Previous step"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-semibold text-ink disabled:opacity-45"
        >
          <SkipBack className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (stepIdx >= preset.frames.length - 1) {
              setStepIdx(0);
            }
            setPlaying((p) => !p);
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
        >
          {playing ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{stepIdx >= preset.frames.length - 1 ? "Replay" : "Auto-Step"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setStepIdx((s) => Math.min(preset.frames.length - 1, s + 1));
          }}
          disabled={stepIdx >= preset.frames.length - 1}
          aria-label="Next step"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-semibold text-ink disabled:opacity-45"
        >
          <span>Step</span>
          <SkipForward className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setStepIdx(0);
          }}
          aria-label="Reset trace"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Code & Variables Grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="min-w-0 overflow-x-auto rounded-xl bg-[#1E1D1B] p-3.5 font-mono text-xs text-[#F5F2ED] md:col-span-7">
          {preset.code.map((lineText, idx) => (
            <div
              key={idx}
              className={cn(
                "rounded-md px-2 py-1 whitespace-pre",
                frame.line === idx && "bg-brand-orange/30 text-white",
              )}
            >
              <span className="mr-3 inline-block w-4 text-white/40 select-none">{idx + 1}</span>
              {lineText}
            </div>
          ))}
        </div>

        <div className="min-w-0 space-y-3 md:col-span-5">
          <div className="rounded-xl border border-border-warm bg-canvas p-3">
            <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Variables in Scope
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {Object.entries(frame.variables).map(([name, val]) => (
                <div key={name} className="rounded-lg border border-border-warm bg-surface p-2">
                  <span className="block font-mono text-[11px] text-ink-muted">{name}</span>
                  <span className="font-mono text-sm font-bold text-ink">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border-warm bg-canvas p-3">
            <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Simulated Output
            </p>
            <pre className="mt-1.5 min-h-14 font-mono text-xs text-ink">
              {frame.output.length > 0 ? frame.output.join("\n") : "(no output yet)"}
            </pre>
          </div>
        </div>
      </div>

      <p className="mt-3 rounded-xl border border-accent-blue/20 bg-accent-blue-soft/60 px-3.5 py-2.5 text-xs font-medium text-ink">
        {frame.note}
      </p>
    </section>
  );
}
