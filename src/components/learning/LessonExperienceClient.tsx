"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpenCheck,
  CheckCircle2,
  Circle,
  Clock,
  Zap,
} from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import { LearningModeProvider, useLearningMode } from "@/components/mdx/LearningModeContext";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import type { LessonHeading } from "@/lib/content/headings";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types/content";

export interface LessonNavLink {
  id: string;
  title: string;
  href: string;
  technologyName: string;
  duration: number;
}

interface LessonMetaProps {
  lessonId: string;
  href: string;
  title: string;
  description: string;
  technologySlug: string;
  technologyName: string;
  category: string;
  difficulty: Difficulty;
  duration: number;
  tags: string[];
  headings: LessonHeading[];
  examTakeaways?: string[];
  prerequisites: LessonNavLink[];
  relatedLessons: LessonNavLink[];
  previousLesson: LessonNavLink | null;
  nextLesson: LessonNavLink | null;
}

function LessonInteractiveShell({
  meta,
  children,
}: {
  meta: LessonMetaProps;
  children: ReactNode;
}) {
  const { mode, setMode } = useLearningMode();
  const { store, markCompleted, toggleBookmark, recordVisit } = useLearnerProgress();

  const isCompleted = Boolean(store.completedLessons[meta.lessonId]);
  const isBookmarked = Boolean(store.bookmarks[meta.lessonId]);

  useEffect(() => {
    recordVisit({
      lessonId: meta.lessonId,
      href: meta.href,
      title: meta.title,
      technologyName: meta.technologyName,
    });
  }, [meta.lessonId, meta.href, meta.title, meta.technologyName, recordVisit]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
        <Link href="/" className="hover:text-brand-orange">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/technologies" className="hover:text-brand-orange">
          Technologies
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/technologies/${meta.technologySlug}`} className="hover:text-brand-orange">
          {meta.technologyName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-ink">{meta.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Main Reading Column */}
        <article className="min-w-0 max-w-full xl:col-span-9">
          {/* Lesson Header Card */}
          <header className="rounded-2xl border border-border-warm bg-surface p-5 shadow-2xs sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-bold text-ink">
                {meta.technologyName}
              </span>
              <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-medium text-ink-muted">
                {meta.category}
              </span>
              <DifficultyBadge difficulty={meta.difficulty} />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{meta.duration} min</span>
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-4xl">
              {meta.title}
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-ink-muted">{meta.description}</p>

            {/* Action Toolbar: Learning Modes + Bookmark + Mark Complete */}
            <div className="mt-5 flex flex-col gap-3 border-t border-border-warm pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="tablist"
                aria-label="Lesson learning mode"
                className="inline-flex max-w-full flex-wrap rounded-xl border border-border-warm bg-canvas p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "understand"}
                  onClick={() => setMode("understand")}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                    mode === "understand"
                      ? "bg-brand-orange text-white shadow-2xs"
                      : "text-ink-muted hover:text-ink",
                  )}
                >
                  <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Understand Completely</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "revise"}
                  onClick={() => setMode("revise")}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                    mode === "revise"
                      ? "bg-ink text-white shadow-2xs"
                      : "text-ink-muted hover:text-ink",
                  )}
                >
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Revise for Exams</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBookmark(meta.lessonId)}
                  aria-pressed={isBookmarked}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                    isBookmarked
                      ? "border-brand-orange bg-brand-orange-tint text-brand-orange"
                      : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                  )}
                >
                  <Bookmark
                    className={cn("h-4 w-4", isBookmarked && "fill-current")}
                    aria-hidden="true"
                  />
                  <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => markCompleted(meta.lessonId, !isCompleted)}
                  aria-pressed={isCompleted}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-colors",
                    isCompleted
                      ? "border-accent-green bg-accent-green text-white"
                      : "border-border-warm bg-surface text-ink hover:border-accent-green hover:text-accent-green",
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Circle className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Prerequisites Banner */}
          {meta.prerequisites.length > 0 && (
            <div className="mt-4 rounded-2xl border border-border-warm bg-surface px-4 py-3 text-xs text-ink-muted">
              <span className="font-bold text-ink">Recommended Prerequisites: </span>
              {meta.prerequisites.map((pre, idx) => (
                <span key={pre.id}>
                  {idx > 0 && ", "}
                  <Link
                    href={pre.href}
                    className="font-semibold text-accent-blue underline underline-offset-4 hover:text-brand-orange"
                  >
                    {pre.title}
                  </Link>
                </span>
              ))}
            </div>
          )}

          {/* Exam Takeaways Strip in Revise Mode */}
          {mode === "revise" && meta.examTakeaways && meta.examTakeaways.length > 0 && (
            <section
              aria-label="Exam Revision Takeaways"
              className="mt-5 rounded-2xl border border-accent-amber/40 bg-accent-amber-soft/75 p-5"
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
                <Zap className="h-4.5 w-4.5 text-accent-amber" aria-hidden="true" />
                <span>High-Yield Exam Takeaways</span>
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink">
                {meta.examTakeaways.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Server-rendered MDX Lesson Content */}
          <div className="mt-6 min-w-0 max-w-full overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-8">
            {children}
          </div>

          {/* Tags */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {meta.tags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="rounded-lg border border-border-warm bg-surface px-2.5 py-1 font-mono text-xs text-ink-muted hover:border-brand-orange/45 hover:text-brand-orange"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* Related Lessons */}
          {meta.relatedLessons.length > 0 && (
            <section aria-labelledby="related-lessons-heading" className="mt-8 min-w-0">
              <h2 id="related-lessons-heading" className="text-lg font-extrabold text-ink">
                Related Lessons
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {meta.relatedLessons.map((rel) => (
                  <Link
                    key={rel.id}
                    href={rel.href}
                    className="flex min-w-0 max-w-full items-center justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4 transition-colors hover:border-brand-orange/50"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-bold text-brand-orange">
                        {rel.technologyName}
                      </span>
                      <span className="block truncate text-sm font-bold text-ink">{rel.title}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Previous / Next Navigation */}
          <nav
            aria-label="Lesson sequence navigation"
            className="mt-8 grid min-w-0 grid-cols-1 gap-3 border-t border-border-warm pt-6 sm:grid-cols-2"
          >
            {meta.previousLesson ? (
              <Link
                href={meta.previousLesson.href}
                className="flex min-h-14 min-w-0 max-w-full items-center gap-3 rounded-2xl border border-border-warm bg-surface p-4 transition-colors hover:border-brand-orange/50"
              >
                <ArrowLeft className="h-4.5 w-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-ink-muted uppercase">
                    Previous Lesson
                  </span>
                  <span className="block truncate text-sm font-bold text-ink">
                    {meta.previousLesson.title}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {meta.nextLesson ? (
              <Link
                href={meta.nextLesson.href}
                className="flex min-h-14 min-w-0 max-w-full items-center justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4 text-right transition-colors hover:border-brand-orange/50"
              >
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-brand-orange uppercase">
                    Next Lesson
                  </span>
                  <span className="block truncate text-sm font-bold text-ink">
                    {meta.nextLesson.title}
                  </span>
                </div>
                <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/practice"
                className="flex min-h-14 min-w-0 max-w-full items-center justify-between gap-3 rounded-2xl border border-brand-orange/35 bg-brand-orange-tint/60 p-4 text-right transition-colors hover:border-brand-orange"
              >
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-brand-orange uppercase">
                    Track Checkpoint
                  </span>
                  <span className="block truncate text-sm font-bold text-ink">
                    Test yourself in Practice Arena
                  </span>
                </div>
                <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
              </Link>
            )}
          </nav>
        </article>

        {/* Desktop Supporting Rail */}
        <aside className="hidden xl:col-span-3 xl:block">
          <div className="sticky top-24 space-y-4">
            {meta.headings.length > 0 && (
              <nav
                aria-label="On this page"
                className="rounded-2xl border border-border-warm bg-surface p-4"
              >
                <p className="text-xs font-bold tracking-wider text-ink-muted uppercase">
                  Lesson Outline
                </p>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {meta.headings.map((h) => (
                    <li key={h.id} className={h.depth === 3 ? "pl-3" : undefined}>
                      <a
                        href={`#${h.id}`}
                        className="block rounded-md py-1 text-ink-muted transition-colors hover:text-brand-orange"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="rounded-2xl border border-border-warm bg-surface p-4">
              <p className="text-xs font-bold text-ink">Need Practice?</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Reinforce concepts with instant-feedback quizzes in the Practice Arena.
              </p>
              <Link
                href="/practice"
                className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-brand-orange px-3 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
              >
                Open Practice Arena
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function LessonExperienceClient({
  meta,
  children,
}: {
  meta: LessonMetaProps;
  children: ReactNode;
}) {
  return (
    <LearningModeProvider>
      <LessonInteractiveShell meta={meta}>{children}</LessonInteractiveShell>
    </LearningModeProvider>
  );
}
