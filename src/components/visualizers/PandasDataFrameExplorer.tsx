"use client";

import { useMemo, useState } from "react";
import { Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LearnerRow {
  id: number;
  name: string;
  track: "SQL" | "Python" | "ML";
  score: number;
  hours: number;
}

const DATASET: LearnerRow[] = [
  { id: 1, name: "Ananya", track: "SQL", score: 92, hours: 14 },
  { id: 2, name: "Rohan", track: "Python", score: 85, hours: 18 },
  { id: 3, name: "Diya", track: "ML", score: 89, hours: 22 },
  { id: 4, name: "Vikram", track: "SQL", score: 74, hours: 9 },
  { id: 5, name: "Neha", track: "Python", score: 95, hours: 20 },
  { id: 6, name: "Arjun", track: "ML", score: 79, hours: 15 },
];

export function PandasDataFrameExplorer() {
  const [trackFilter, setTrackFilter] = useState<"ALL" | "SQL" | "Python" | "ML">("ALL");
  const [minScore, setMinScore] = useState(70);
  const [groupByTrack, setGroupByTrack] = useState(false);

  const filteredRows = useMemo(() => {
    return DATASET.filter(
      (row) => (trackFilter === "ALL" || row.track === trackFilter) && row.score >= minScore,
    ).sort((a, b) => b.score - a.score);
  }, [trackFilter, minScore]);

  const groupedSummary = useMemo(() => {
    const groups = new Map<string, { count: number; totalScore: number; totalHours: number }>();
    for (const row of filteredRows) {
      const existing = groups.get(row.track) ?? { count: 0, totalScore: 0, totalHours: 0 };
      groups.set(row.track, {
        count: existing.count + 1,
        totalScore: existing.totalScore + row.score,
        totalHours: existing.totalHours + row.hours,
      });
    }
    return Array.from(groups.entries()).map(([track, stats]) => ({
      track,
      count: stats.count,
      avgScore: (stats.totalScore / stats.count).toFixed(1),
      avgHours: (stats.totalHours / stats.count).toFixed(1),
    }));
  }, [filteredRows]);

  const codeExpression = useMemo(() => {
    const parts: string[] = [];
    if (trackFilter !== "ALL") parts.push(`(df["track"] == "${trackFilter}")`);
    if (minScore > 70) parts.push(`(df["score"] >= ${minScore})`);
    const base = parts.length > 0 ? `df[${parts.join(" & ")}]` : "df";
    return groupByTrack
      ? `${base}.groupby("track")[["score", "hours"]].mean()`
      : `${base}.sort_values("score", ascending=False)`;
  }, [trackFilter, minScore, groupByTrack]);

  return (
    <section
      aria-label="Interactive Pandas DataFrame Explorer"
      className="my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-green-soft text-accent-green">
            <Table2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-ink">Pandas DataFrame Explorer</h3>
            <p className="text-xs text-ink-muted">Interactive filter, sort, and groupby simulation</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setGroupByTrack((g) => !g)}
          aria-pressed={groupByTrack}
          className={cn(
            "min-h-10 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition-colors",
            groupByTrack
              ? "border-brand-orange bg-brand-orange text-white"
              : "border-border-warm bg-canvas text-ink",
          )}
        >
          {groupByTrack ? "GroupBy: ON" : "GroupBy Track"}
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "SQL", "Python", "ML"] as const).map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => setTrackFilter(track)}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                trackFilter === track
                  ? "border-brand-orange bg-brand-orange-tint text-brand-orange"
                  : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
              )}
            >
              {track}
            </button>
          ))}
        </div>

        <label className="flex min-w-0 items-center gap-3 rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs">
          <span className="shrink-0 font-semibold text-ink">
            score &gt;= <span className="font-mono text-brand-orange">{minScore}</span>
          </span>
          <input
            type="range"
            min={70}
            max={95}
            step={5}
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="min-w-0 flex-1 max-w-36 accent-[#C65D25]"
          />
        </label>
      </div>

      <div className="mt-3 overflow-x-auto rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-white">
        <code>{codeExpression}</code>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
        {groupByTrack ? (
          <table className="w-full min-w-[320px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="py-2 pr-3">track</th>
                <th className="py-2 pr-3">count</th>
                <th className="py-2 pr-3">mean(score)</th>
                <th className="py-2">mean(hours)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {groupedSummary.map((row) => (
                <tr key={row.track}>
                  <td className="py-2 pr-3 font-bold text-ink">{row.track}</td>
                  <td className="py-2 pr-3 text-ink-muted">{row.count}</td>
                  <td className="py-2 pr-3 font-semibold text-accent-green">{row.avgScore}</td>
                  <td className="py-2 text-ink">{row.avgHours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[340px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="py-2 pr-3">index</th>
                <th className="py-2 pr-3">name</th>
                <th className="py-2 pr-3">track</th>
                <th className="py-2 pr-3">score</th>
                <th className="py-2">hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-ink-muted">
                    Empty DataFrame — lower the score filter to inspect matching rows.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-3 text-ink-muted">{row.id - 1}</td>
                    <td className="py-2 pr-3 font-semibold text-ink">{row.name}</td>
                    <td className="py-2 pr-3 text-ink-muted">{row.track}</td>
                    <td className="py-2 pr-3 font-bold text-brand-orange">{row.score}</td>
                    <td className="py-2 text-ink">{row.hours}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
