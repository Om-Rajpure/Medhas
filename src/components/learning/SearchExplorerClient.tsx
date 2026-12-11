"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import { searchEntries } from "@/lib/search/query";
import { cn } from "@/lib/utils";
import type { Difficulty, SearchIndexEntry } from "@/types/content";

export function SearchExplorerClient({
  entries,
  initialQuery = "",
  technologies,
}: {
  entries: SearchIndexEntry[];
  initialQuery?: string;
  technologies: Array<{ slug: string; name: string }>;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedTech, setSelectedTech] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | "all">("all");

  const results = useMemo(
    () =>
      searchEntries(entries, {
        query,
        technology: selectedTech,
        difficulty: selectedDifficulty,
      }),
    [entries, query, selectedTech, selectedDifficulty],
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border-warm bg-surface p-4 sm:p-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by concept, technology, or tag (e.g. joins, broadcasting, range)..."
            aria-label="Search technologies and published lessons"
            className="h-12 w-full rounded-xl border border-border-warm bg-canvas pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-brand-orange focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by technology">
            <button
              type="button"
              onClick={() => setSelectedTech("all")}
              className={cn(
                "min-h-9 rounded-lg border px-2.5 py-1 text-xs font-semibold",
                selectedTech === "all"
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
              )}
            >
              All Tracks
            </button>
            {technologies.map((tech) => (
              <button
                key={tech.slug}
                type="button"
                onClick={() => setSelectedTech(tech.slug)}
                className={cn(
                  "min-h-9 rounded-lg border px-2.5 py-1 text-xs font-semibold",
                  selectedTech === tech.slug
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
                )}
              >
                {tech.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by difficulty">
            {(["all", "beginner", "intermediate", "advanced"] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={cn(
                  "min-h-9 rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize",
                  selectedDifficulty === diff
                    ? "border-ink bg-ink text-white"
                    : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
                )}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs font-semibold text-ink-muted">
        Showing {results.length} {results.length === 1 ? "result" : "results"}
        {query.trim() ? ` for "${query.trim()}"` : ""}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface p-8 text-center">
          <p className="text-base font-bold text-ink">
            No matching lessons or technologies found
            {query.trim() ? ` for "${query.trim()}"` : ""}.
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Try searching for <span className="font-mono text-ink">sql</span>,{" "}
            <span className="font-mono text-ink">joins</span>,{" "}
            <span className="font-mono text-ink">python</span>,{" "}
            <span className="font-mono text-ink">numpy</span>, or reset filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedTech("all");
              setSelectedDifficulty("all");
            }}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {results.map((entry) => (
            <li key={entry.id}>
              <Link
                href={entry.href}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4 transition-colors hover:border-brand-orange/50 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-border-warm bg-canvas px-2 py-0.5 font-mono text-[11px] font-bold text-brand-orange uppercase">
                      {entry.type === "technology" ? "Track" : entry.technologyName}
                    </span>
                    <span className="text-xs text-ink-muted">{entry.category}</span>
                    {entry.difficulty && <DifficultyBadge difficulty={entry.difficulty} />}
                    {entry.duration && (
                      <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{entry.duration}m</span>
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-extrabold text-ink group-hover:text-brand-orange">
                    {entry.title}
                  </h2>
                  <p className="text-sm text-ink-muted">{entry.description}</p>
                </div>
                <ArrowRight
                  className="h-4.5 w-4.5 shrink-0 text-ink-muted group-hover:text-brand-orange"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
