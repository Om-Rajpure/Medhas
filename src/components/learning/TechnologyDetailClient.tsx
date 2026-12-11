"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types/content";

export interface TechLessonListItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  duration: number;
  order: number;
  tags: string[];
}

export function TechnologyDetailClient({
  techSlug,
  lessons,
}: {
  techSlug: string;
  lessons: TechLessonListItem[];
}) {
  const { store } = useLearnerProgress();
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "remaining">("all");

  const completedSet = useMemo(() => new Set(Object.keys(store.completedLessons)), [store.completedLessons]);

  const completedCount = lessons.filter((l) => completedSet.has(l.id)).length;
  const pct = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      if (difficultyFilter !== "all" && lesson.difficulty !== difficultyFilter) {
        return false;
      }
      const isDone = completedSet.has(lesson.id);
      if (statusFilter === "completed" && !isDone) return false;
      if (statusFilter === "remaining" && isDone) return false;
      return true;
    });
  }, [lessons, difficultyFilter, statusFilter, completedSet]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, TechLessonListItem[]>();
    for (const lesson of filteredLessons) {
      const list = map.get(lesson.category) ?? [];
      list.push(lesson);
      map.set(lesson.category, list);
    }
    return Array.from(map.entries());
  }, [filteredLessons]);

  if (lessons.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-border-warm bg-surface p-6 text-sm text-ink-muted">
        Published lessons for this track are coming soon. Add a valid MDX file under{" "}
        <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs text-ink">
          content/technologies/{techSlug}/lessons/
        </code>{" "}
        to publish automatically.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-6">
      {/* Progress & Filter Bar */}
      <div className="rounded-2xl border border-border-warm bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Track Progress
            </p>
            <p className="mt-1 text-sm font-bold text-ink">
              {completedCount} of {lessons.length} lessons completed ({pct}%)
            </p>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle sm:max-w-xs">
            <div
              className="h-full rounded-full bg-accent-green transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-border-warm pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by difficulty">
            {(["all", "beginner", "intermediate", "advanced"] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(diff)}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                  difficultyFilter === diff
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
                )}
              >
                {diff}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by completion">
            {(
              [
                { key: "all", label: "All" },
                { key: "remaining", label: "To Learn" },
                { key: "completed", label: "Completed" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setStatusFilter(opt.key)}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  statusFilter === opt.key
                    ? "border-ink bg-ink text-white"
                    : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Groups */}
      {groupedByCategory.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface p-6 text-center text-sm text-ink-muted">
          No lessons match your selected filters.{" "}
          <button
            type="button"
            onClick={() => {
              setDifficultyFilter("all");
              setStatusFilter("all");
            }}
            className="font-semibold text-brand-orange underline underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        groupedByCategory.map(([category, categoryLessons]) => (
          <section key={category} aria-label={category}>
            <h2 className="text-lg font-extrabold text-ink">{category}</h2>
            <div className="mt-3 space-y-3">
              {categoryLessons.map((lesson) => {
                const isDone = completedSet.has(lesson.id);
                return (
                  <Link
                    key={lesson.id}
                    href={`/technologies/${techSlug}/${lesson.slug}`}
                    className="group flex flex-col justify-between gap-4 rounded-2xl border border-border-warm bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-brand-orange/50 hover:shadow-xs sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-ink-muted">
                          #{String(lesson.order).padStart(2, "0")}
                        </span>
                        <DifficultyBadge difficulty={lesson.difficulty} />
                        <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{lesson.duration} min</span>
                        </span>
                        {isDone && (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-accent-green/30 bg-accent-green-soft px-2 py-0.5 text-[11px] font-bold text-accent-green">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Completed</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-extrabold text-ink group-hover:text-brand-orange sm:text-lg">
                        {lesson.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-muted">{lesson.description}</p>
                    </div>

                    <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 self-start rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-bold text-ink transition-colors group-hover:border-brand-orange group-hover:text-brand-orange sm:self-center">
                      <span>{isDone ? "Review" : "Start lesson"}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
