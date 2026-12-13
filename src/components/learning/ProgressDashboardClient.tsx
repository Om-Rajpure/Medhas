"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, Flame, Trash2, Trophy } from "lucide-react";
import type { LessonSummaryCard } from "@/components/learning/HomeDashboardClient";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";

export function ProgressDashboardClient({
  totalPublishedLessons,
  lessonLookup,
}: {
  totalPublishedLessons: number;
  lessonLookup: Record<string, LessonSummaryCard>;
}) {
  const { store, clearProgress, setDefaultMode } = useLearnerProgress();
  const [confirmClear, setConfirmClear] = useState(false);

  const completedSectionIds = Object.values(store.sectionProgress).flatMap(
    (entry) => entry.completedSectionIds,
  );
  const uniqueCompletedIds = Array.from(
    new Set([...Object.keys(store.completedLessons), ...completedSectionIds]),
  );
  const completedItems = uniqueCompletedIds
    .map((id) => lessonLookup[id])
    .filter((item): item is LessonSummaryCard => Boolean(item));

  const bookmarkedItems = Object.keys(store.bookmarks)
    .map((id) => lessonLookup[id])
    .filter((item): item is LessonSummaryCard => Boolean(item));

  const completionPct =
    totalPublishedLessons > 0
      ? Math.round((completedItems.length / totalPublishedLessons) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Genuine Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink-muted uppercase">
            <CheckCircle2 className="h-4 w-4 text-accent-green" aria-hidden="true" />
            <span>Lessons Completed</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
            {completedItems.length} / {totalPublishedLessons}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">{completionPct}% overall completion</p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink-muted uppercase">
            <Bookmark className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            <span>Saved Bookmarks</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
            {bookmarkedItems.length}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">Pinned for quick revision</p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink-muted uppercase">
            <Flame className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            <span>Active Streak</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
            {store.streak.currentStreak} {store.streak.currentStreak === 1 ? "day" : "days"}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            Longest streak: {store.streak.longestStreak} days
          </p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink-muted uppercase">
            <Trophy className="h-4 w-4 text-accent-blue" aria-hidden="true" />
            <span>Quiz Attempts</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
            {store.quizResults.length}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">Practice Arena attempts</p>
        </div>
      </div>

      {/* Streak Rules Notice */}
      <div className="rounded-2xl border border-border-warm bg-surface p-4 text-xs leading-relaxed text-ink-muted">
        <span className="font-bold text-ink">How Streaks &amp; Storage Work: </span>
        A day counts toward your streak when you open a lesson, mark one complete, or complete a
        Practice Arena quiz. Streaks stay active if your last activity was today or yesterday and
        reset after two or more inactive calendar days. All data is stored locally in this browser
        only and does not sync across devices.
      </div>

      {/* Completed & Bookmarked Grids */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border-warm bg-surface p-5">
          <h2 className="text-base font-extrabold text-ink">Completed Lessons</h2>
          {completedItems.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              You have not marked any lessons complete yet. Open a track to begin.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {completedItems.map((item) => (
                <li key={item.id} className="min-w-0">
                  <Link
                    href={item.href}
                    className="flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-sm font-semibold text-ink hover:border-brand-orange/45"
                  >
                    <span className="min-w-0 flex-1 truncate">{item.title}</span>
                    <span className="shrink-0 text-xs text-accent-green">
                      {item.technologyName}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0 rounded-2xl border border-border-warm bg-surface p-4 sm:p-5">
          <h2 className="text-base font-extrabold text-ink">Bookmarked Lessons</h2>
          {bookmarkedItems.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No bookmarks saved yet. Use the Bookmark button inside any lesson.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {bookmarkedItems.map((item) => (
                <li key={item.id} className="min-w-0">
                  <Link
                    href={item.href}
                    className="flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-sm font-semibold text-ink hover:border-brand-orange/45"
                  >
                    <span className="min-w-0 flex-1 truncate">{item.title}</span>
                    <span className="shrink-0 text-xs text-brand-orange">
                      {item.technologyName}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Preferences & Data Reset */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border-warm bg-surface p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-extrabold text-ink">Preferences &amp; Browser Data</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Preferred mode:{" "}
            <button
              type="button"
              onClick={() => {
                const current = store.preferences.defaultLearningMode;
                const next =
                  current === "understand"
                    ? "revise"
                    : current === "revise"
                      ? "interview"
                      : "understand";
                setDefaultMode(next);
              }}
              className="font-bold text-brand-orange underline underline-offset-4"
            >
              {store.preferences.defaultLearningMode === "understand"
                ? "Understand Completely"
                : store.preferences.defaultLearningMode === "revise"
                  ? "Revise for Exams"
                  : "Interview Preparation"}
            </button>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-accent-red/35 bg-accent-red-soft/60 px-4 py-2 text-xs font-bold text-accent-red hover:bg-accent-red-soft"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear Local Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearProgress();
                  setConfirmClear(false);
                }}
                className="inline-flex min-h-11 items-center rounded-xl bg-accent-red px-4 py-2 text-xs font-bold text-white"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="inline-flex min-h-11 items-center rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-semibold text-ink"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
