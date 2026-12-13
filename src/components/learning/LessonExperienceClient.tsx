"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpenCheck,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Zap,
} from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import {
  SectionNavigationProvider,
  type TopicNavSummary,
} from "@/components/learning/SectionNavigationContext";
import {
  DesktopSectionNav,
  MobileSectionNav,
} from "@/components/learning/SectionNavigationPanels";
import { LearningModeProvider, useLearningMode } from "@/components/mdx/LearningModeContext";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import type { LessonHeading } from "@/lib/content/headings";
import type { LearningMode } from "@/lib/storage/types";
import { cn } from "@/lib/utils";
import type { Difficulty, LessonSectionMeta } from "@/types/content";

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
  topicNumber: string;
  title: string;
  description: string;
  technologySlug: string;
  technologyName: string;
  category: string;
  difficulty: Difficulty;
  duration: number;
  tags: string[];
  headings: LessonHeading[];
  sections: LessonSectionMeta[];
  availableTopics: TopicNavSummary[];
  examTakeaways?: string[];
  trackLessonIds: string[];
  prerequisites: LessonNavLink[];
  relatedLessons: LessonNavLink[];
  previousLesson: LessonNavLink | null;
  nextLesson: LessonNavLink | null;
}

const MODE_OPTIONS: Array<{
  id: LearningMode;
  label: string;
  shortLabel: string;
  labelSuffix: string;
  icon: typeof BookOpenCheck;
  activeClass: string;
}> = [
  {
    id: "understand",
    label: "Understand Completely",
    shortLabel: "Understand",
    labelSuffix: " Completely",
    icon: BookOpenCheck,
    activeClass: "bg-brand-orange text-white shadow-2xs",
  },
  {
    id: "revise",
    label: "Revise for Exams",
    shortLabel: "Revise",
    labelSuffix: " for Exams",
    icon: Zap,
    activeClass: "bg-ink text-white shadow-2xs",
  },
  {
    id: "interview",
    label: "Interview Preparation",
    shortLabel: "Interview",
    labelSuffix: " Preparation",
    icon: Briefcase,
    activeClass: "bg-accent-blue text-white shadow-2xs",
  },
];

function LessonInteractiveShell({
  meta,
  children,
}: {
  meta: LessonMetaProps;
  children: ReactNode;
}) {
  const { mode, setMode } = useLearningMode();
  const { store, markCompleted, toggleBookmark, recordVisit } = useLearnerProgress();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [navCollapsed, setNavCollapsed] = useState(false);

  const isCompleted = Boolean(store.completedLessons[meta.lessonId]);
  const isBookmarked = Boolean(store.bookmarks[meta.lessonId]);
  const trackTotal = meta.trackLessonIds.length;
  const trackCompletedCount = meta.trackLessonIds.filter((id) =>
    Boolean(store.completedLessons[id]),
  ).length;
  const trackPct = trackTotal > 0 ? Math.round((trackCompletedCount / trackTotal) * 100) : 0;

  useEffect(() => {
    recordVisit({
      lessonId: meta.lessonId,
      href: meta.href,
      title: meta.title,
      technologyName: meta.technologyName,
    });
  }, [meta.lessonId, meta.href, meta.title, meta.technologyName, recordVisit]);

  const handleModeKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (currentIdx + 1) % MODE_OPTIONS.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (currentIdx - 1 + MODE_OPTIONS.length) % MODE_OPTIONS.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = MODE_OPTIONS.length - 1;
    }
    if (nextIdx !== null) {
      event.preventDefault();
      const target = MODE_OPTIONS[nextIdx];
      if (target) {
        setMode(target.id);
        tabRefs.current[nextIdx]?.focus();
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
        <Link href="/technologies" className="hover:text-brand-orange">
          Technologies
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <Link href={`/technologies/${meta.technologySlug}`} className="hover:text-brand-orange">
          {meta.technologyName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-ink">Topic {meta.topicNumber}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Main Reading Column */}
        <article
          className={cn(
            "min-w-0 max-w-full",
            navCollapsed ? "xl:col-span-11" : "xl:col-span-9",
          )}
        >
          {/* Lesson Header Card */}
          <header className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-brand-orange/30 bg-brand-orange-tint px-2.5 py-1 font-mono text-xs font-bold text-brand-orange">
                  Topic {meta.topicNumber}
                </span>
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

              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span className="font-semibold text-ink">
                  {isCompleted ? "Lesson completed" : "In progress"}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">
                  {meta.technologyName} {trackCompletedCount}/{trackTotal} ({trackPct}%)
                </span>
              </div>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-4xl">
              {meta.title}
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-ink-muted">{meta.description}</p>

            {/* Real Track Progress Bar */}
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle" aria-hidden="true">
              <div
                className="h-full rounded-full bg-accent-green transition-all duration-300"
                style={{ width: `${trackPct}%` }}
              />
            </div>

            {/* Action Toolbar: Learning Modes + Bookmark + Mark Complete */}
            <div className="mt-5 flex flex-col gap-3 border-t border-border-warm pt-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Lesson learning mode"
                className="grid w-full grid-cols-3 gap-1 rounded-xl border border-border-warm bg-canvas p-1 sm:inline-flex sm:w-auto sm:flex-wrap"
              >
                {MODE_OPTIONS.map((opt, idx) => {
                  const Icon = opt.icon;
                  const selected = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setMode(opt.id)}
                      onKeyDown={(e) => handleModeKeyDown(e, idx)}
                      className={cn(
                        "inline-flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-center text-[11px] leading-tight font-bold transition-colors sm:flex-row sm:justify-start sm:gap-1.5 sm:px-3 sm:py-2 sm:text-left sm:text-xs",
                        selected ? opt.activeClass : "text-ink-muted hover:text-ink",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="max-w-full truncate sm:overflow-visible sm:whitespace-nowrap">
                        {opt.shortLabel}
                        <span className="sr-only sm:not-sr-only">{opt.labelSuffix}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBookmark(meta.lessonId)}
                  aria-pressed={isBookmarked}
                  className={cn(
                    "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:flex-initial sm:px-3.5",
                    isBookmarked
                      ? "border-brand-orange bg-brand-orange-tint text-brand-orange"
                      : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                  )}
                >
                  <Bookmark
                    className={cn("h-4 w-4 shrink-0", isBookmarked && "fill-current")}
                    aria-hidden="true"
                  />
                  <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => markCompleted(meta.lessonId, !isCompleted)}
                  aria-pressed={isCompleted}
                  className={cn(
                    "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:flex-initial sm:px-4",
                    isCompleted
                      ? "border-accent-green bg-accent-green text-white"
                      : "border-border-warm bg-surface text-ink hover:border-accent-green hover:text-accent-green",
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0" aria-hidden="true" />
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

          {/* Mobile & Tablet Expandable Section Navigation */}
          <div className="mt-5">
            <MobileSectionNav />
          </div>

          {/* Server-rendered MDX Lesson Content */}
          <div className="mt-4 min-w-0 max-w-full rounded-2xl border border-border-warm bg-surface p-3.5 shadow-2xs sm:p-8">
            {children}
          </div>

          {/* End-of-Lesson Completion Bar */}
          <section
            aria-label="Lesson completion"
            className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4 sm:flex-row sm:items-center sm:p-5"
          >
            <div>
              <p className="text-sm font-extrabold text-ink">
                {isCompleted
                  ? `Topic ${meta.topicNumber} marked as completed`
                  : `Finished studying Topic ${meta.topicNumber}?`}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                Completion is saved locally in your browser and updates your {meta.technologyName}{" "}
                track progress ({trackCompletedCount} of {trackTotal}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => markCompleted(meta.lessonId, !isCompleted)}
              aria-pressed={isCompleted}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors",
                isCompleted
                  ? "border-accent-green bg-accent-green text-white"
                  : "border-brand-orange bg-brand-orange text-white hover:bg-brand-orange-hover",
              )}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isCompleted ? "Completed" : "Mark as Completed"}</span>
            </button>
          </section>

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
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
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
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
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
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
                    Test yourself in Practice Arena
                  </span>
                </div>
                <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
              </Link>
            )}
          </nav>
        </article>

        {/* Desktop Supporting Rail */}
        <aside
          className={cn(
            "hidden xl:block",
            navCollapsed ? "xl:col-span-1" : "xl:col-span-3",
          )}
        >
          <div className="sticky top-20 space-y-4">
            <DesktopSectionNav
              collapsed={navCollapsed}
              onToggleCollapse={() => setNavCollapsed((v) => !v)}
            />

            {!navCollapsed && (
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
            )}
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
      <SectionNavigationProvider
        lessonId={meta.lessonId}
        topicNumber={meta.topicNumber}
        topicTitle={meta.title}
        technologySlug={meta.technologySlug}
        technologyName={meta.technologyName}
        sections={meta.sections}
        availableTopics={meta.availableTopics}
      >
        <LessonInteractiveShell meta={meta}>{children}</LessonInteractiveShell>
      </SectionNavigationProvider>
    </LearningModeProvider>
  );
}
