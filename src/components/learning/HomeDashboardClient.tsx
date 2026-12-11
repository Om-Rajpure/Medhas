"use client";

import Link from "next/link";
import { ArrowRight, Bookmark, CheckCircle2, Flame, PlayCircle } from "lucide-react";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";

export interface LessonSummaryCard {
  id: string;
  title: string;
  href: string;
  technologyName: string;
  duration: number;
}

export function HomeDashboardClient({
  totalPublishedLessons,
  lessonLookup,
}: {
  totalPublishedLessons: number;
  lessonLookup: Record<string, LessonSummaryCard>;
}) {
  const { store } = useLearnerProgress();

  const completedSectionIds = Object.values(store.sectionProgress).flatMap(
    (entry) => entry.completedSectionIds,
  );
  const allCompletedIds = new Set([
    ...Object.keys(store.completedLessons),
    ...completedSectionIds,
  ]);
  const completedCount = Array.from(allCompletedIds).filter((id) => Boolean(lessonLookup[id])).length;
  const bookmarkItems = Object.keys(store.bookmarks)
    .map((id) => lessonLookup[id])
    .filter((item): item is LessonSummaryCard => Boolean(item));

  const lastVisit = store.lastVisitedLesson;

  return (
    <section aria-labelledby="personal-progress-heading" className="mt-8">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Continue Learning Card */}
        <div className="rounded-2xl border border-border-warm bg-surface p-5 shadow-2xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 id="personal-progress-heading" className="text-base font-bold text-ink">
              {lastVisit ? "Continue Learning" : "Start Your First Concept"}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-semibold text-ink">
              <Flame className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>{store.streak.currentStreak} day streak</span>
            </span>
          </div>

          {lastVisit ? (
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-brand-orange/25 bg-brand-orange-tint/45 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
                  {lastVisit.technologyName}
                </p>
                <p className="mt-0.5 truncate text-base font-extrabold text-ink">
                  {lastVisit.title}
                </p>
              </div>
              <Link
                href={lastVisit.href}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2 text-sm font-bold text-white hover:bg-brand-orange-hover"
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>Resume Lesson</span>
              </Link>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-border-warm bg-canvas p-4">
              <p className="text-sm text-ink-muted">
                No lessons started in this browser yet. Begin with{" "}
                <Link
                  href="/technologies/sql/topic-01-sql-database-fundamentals"
                  className="font-semibold text-brand-orange underline underline-offset-4"
                >
                  SQL Topic 01
                </Link>{" "}
                or{" "}
                <Link
                  href="/technologies/python/introduction-to-python"
                  className="font-semibold text-brand-orange underline underline-offset-4"
                >
                  Introduction to Python
                </Link>
                .
              </p>
            </div>
          )}

          {/* Genuine Local Progress Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <CheckCircle2 className="h-4 w-4 text-accent-green" aria-hidden="true" />
              <span>
                {completedCount} of {totalPublishedLessons} published lessons completed
              </span>
            </span>
            <Link
              href="/progress"
              className="inline-flex items-center gap-1 font-semibold text-accent-blue hover:underline"
            >
              <span>Full progress report</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Saved Bookmarks */}
        <div className="rounded-2xl border border-border-warm bg-surface p-5 shadow-2xs lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Bookmark className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>Bookmarks</span>
            </h2>
            <span className="font-mono text-xs text-ink-muted">{bookmarkItems.length} saved</span>
          </div>

          {bookmarkItems.length === 0 ? (
            <p className="mt-4 rounded-xl border border-border-warm bg-canvas p-4 text-sm text-ink-muted">
              Tap the bookmark button inside any lesson to pin quick revision references here.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {bookmarkItems.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-sm transition-colors hover:border-brand-orange/45"
                  >
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold text-brand-orange">
                        {item.technologyName}
                      </span>
                      <span className="block truncate font-semibold text-ink">{item.title}</span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-ink-muted">
                      {item.duration}m
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
