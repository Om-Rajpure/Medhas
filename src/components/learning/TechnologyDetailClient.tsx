"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types/content";

export interface TechTopicListItem {
  id: string;
  slug: string;
  topicNumber: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  duration: number;
  sectionIds: string[];
}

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
  topics = [],
  lessons,
}: {
  techSlug: string;
  topics?: TechTopicListItem[];
  lessons: TechLessonListItem[];
}) {
  const { store } = useLearnerProgress();
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "remaining">("all");

  const completedSet = useMemo(() => new Set(Object.keys(store.completedLessons)), [store.completedLessons]);

  const totalTopicSections = topics.reduce((sum, t) => sum + t.sectionIds.length, 0);
  const completedTopicSections = topics.reduce((sum, t) => {
    const doneIds = new Set(store.sectionProgress[t.id]?.completedSectionIds ?? []);
    return sum + t.sectionIds.filter((id) => doneIds.has(id)).length;
  }, 0);

  const totalUnits = totalTopicSections + lessons.length;
  const completedUnits =
    completedTopicSections + lessons.filter((l) => completedSet.has(l.id)).length;
  const pct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {
      if (difficultyFilter !== "all" && topic.difficulty !== difficultyFilter) {
        return false;
      }
      const doneIds = new Set(store.sectionProgress[topic.id]?.completedSectionIds ?? []);
      const isDone =
        topic.sectionIds.length > 0 && topic.sectionIds.every((id) => doneIds.has(id));
      if (statusFilter === "completed" && !isDone) return false;
      if (statusFilter === "remaining" && isDone) return false;
      return true;
    });
  }, [topics, difficultyFilter, statusFilter, store.sectionProgress]);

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

  if (lessons.length === 0 && topics.length === 0) {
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
              {completedUnits} of {totalUnits}{" "}
              {topics.length > 0 ? "sections & lessons" : "lessons"} completed ({pct}%)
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

      {/* Structured Topics Learning Path */}
      {filteredTopics.length > 0 && (
        <section aria-label="Learning path topics">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-extrabold text-ink">Learning Path Topics</h2>
            <span className="font-mono text-xs text-ink-muted">
              {filteredTopics.length} {filteredTopics.length === 1 ? "topic" : "topics"}
            </span>
          </div>
          <div className="mt-3 space-y-3">
            {filteredTopics.map((topic) => {
              const doneIds = new Set(store.sectionProgress[topic.id]?.completedSectionIds ?? []);
              const doneCount = topic.sectionIds.filter((id) => doneIds.has(id)).length;
              const secTotal = topic.sectionIds.length;
              const topicPct = secTotal > 0 ? Math.round((doneCount / secTotal) * 100) : 0;
              const isTopicDone = secTotal > 0 && doneCount === secTotal;

              return (
                <Link
                  key={topic.id}
                  href={`/technologies/${techSlug}/${topic.slug}`}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-border-warm bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-brand-orange/50 hover:shadow-xs sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-brand-orange/30 bg-brand-orange-tint px-2 py-0.5 font-mono text-xs font-bold text-brand-orange">
                        Topic {topic.topicNumber}
                      </span>
                      <span className="rounded-md border border-border-warm bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                        {secTotal} {secTotal === 1 ? "section" : "sections"}
                      </span>
                      <DifficultyBadge difficulty={topic.difficulty} />
                      <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{topic.duration} min</span>
                      </span>
                      {isTopicDone ? (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-accent-green/30 bg-accent-green-soft px-2 py-0.5 text-[11px] font-bold text-accent-green">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Completed</span>
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] font-semibold text-ink-muted">
                          {doneCount}/{secTotal} ({topicPct}%)
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-extrabold text-ink group-hover:text-brand-orange sm:text-lg">
                      {topic.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">{topic.description}</p>
                  </div>

                  <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 self-start rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-bold text-ink transition-colors group-hover:border-brand-orange group-hover:text-brand-orange sm:self-center">
                    <span>{isTopicDone ? "Review topic" : "Open topic"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Category Groups (Standalone Lessons) */}
      {groupedByCategory.length === 0 && filteredTopics.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface p-6 text-center text-sm text-ink-muted">
          No topics or lessons match your selected filters.{" "}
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
