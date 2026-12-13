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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  Eye,
  LayoutList,
  ListTree,
  Zap,
} from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import { LearningModeProvider, useLearningMode } from "@/components/mdx/LearningModeContext";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import type { LearningMode } from "@/lib/storage/types";
import { cn } from "@/lib/utils";
import type { Difficulty, LearningModeName } from "@/types/content";

export interface SectionSiblingLink {
  id: string;
  sectionNumber: string;
  order: number;
  title: string;
  href: string;
  duration: number;
}

export interface TopicSiblingLink {
  id: string;
  topicNumber: string;
  title: string;
  href: string;
}

export interface SectionPageMetaProps {
  sectionId: string;
  sectionNumber: string;
  sectionTitle: string;
  sectionDescription: string;
  sectionHref: string;
  duration: number;
  difficulty: Difficulty;
  completable: boolean;
  availableModes: LearningModeName[];
  technologySlug: string;
  technologyName: string;
  topicId: string;
  topicNumber: string;
  topicTitle: string;
  topicHref: string;
  orderedSections: SectionSiblingLink[];
  previousSection: SectionSiblingLink | null;
  nextSection: SectionSiblingLink | null;
  nextTopic: TopicSiblingLink | null;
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

function SectionInteractiveShell({
  meta,
  children,
}: {
  meta: SectionPageMetaProps;
  children: ReactNode;
}) {
  const { mode, setMode } = useLearningMode();
  const {
    store,
    toggleBookmark,
    recordVisit,
    recordSectionViewed,
    toggleSectionCompleted,
  } = useLearnerProgress();

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const lastRecordedSectionRef = useRef<string | null>(null);

  const topicProgress = store.sectionProgress[meta.topicId];
  const validIds = new Set(meta.orderedSections.map((s) => s.id));
  const completedSet = new Set(
    (topicProgress?.completedSectionIds ?? []).filter((id) => validIds.has(id)),
  );
  const viewedSet = new Set(
    (topicProgress?.viewedSectionIds ?? []).filter((id) => validIds.has(id)),
  );

  const isCompleted = completedSet.has(meta.sectionId);
  const isBookmarked = Boolean(store.bookmarks[meta.sectionId]);
  const totalSections = meta.orderedSections.length;
  const completedCount = completedSet.size;
  const topicPct = totalSections > 0 ? Math.round((completedCount / totalSections) * 100) : 0;

  useEffect(() => {
    if (lastRecordedSectionRef.current === meta.sectionId) return;
    lastRecordedSectionRef.current = meta.sectionId;

    // Opening a section records it as viewed/last-visited, never as completed
    recordSectionViewed(meta.topicId, meta.sectionId);
    recordVisit({
      lessonId: meta.sectionId,
      href: meta.sectionHref,
      title: `Topic ${meta.topicNumber} · ${meta.sectionNumber}. ${meta.sectionTitle}`,
      technologyName: meta.technologyName,
    });
  }, [
    meta.sectionHref,
    meta.sectionId,
    meta.sectionNumber,
    meta.sectionTitle,
    meta.technologyName,
    meta.topicId,
    meta.topicNumber,
    recordSectionViewed,
    recordVisit,
  ]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
        mobileToggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const visibleModes = MODE_OPTIONS.filter((opt) => meta.availableModes.includes(opt.id));

  const handleModeKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (currentIdx + 1) % visibleModes.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (currentIdx - 1 + visibleModes.length) % visibleModes.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = visibleModes.length - 1;
    }
    if (nextIdx !== null) {
      event.preventDefault();
      const target = visibleModes[nextIdx];
      if (target) {
        setMode(target.id);
        tabRefs.current[nextIdx]?.focus();
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted"
      >
        <Link href="/technologies" className="hover:text-brand-orange">
          Technologies
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <Link href={`/technologies/${meta.technologySlug}`} className="hover:text-brand-orange">
          {meta.technologyName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <Link href={meta.topicHref} className="hover:text-brand-orange">
          Topic {meta.topicNumber}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words font-semibold text-ink">
          Section {meta.sectionNumber}: {meta.sectionTitle}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Main Reading Column */}
        <article
          className={cn(
            "min-w-0 max-w-full",
            navCollapsed ? "xl:col-span-11" : "xl:col-span-9",
          )}
        >
          {/* Section Header */}
          <header className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={meta.topicHref}
                  className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-bold text-ink hover:border-brand-orange/45 hover:text-brand-orange"
                >
                  Topic {meta.topicNumber}: {meta.topicTitle}
                </Link>
                <span className="rounded-lg border border-brand-orange/30 bg-brand-orange-tint px-2.5 py-1 font-mono text-xs font-bold text-brand-orange">
                  Section {meta.sectionNumber} of {String(totalSections).padStart(2, "0")}
                </span>
                <DifficultyBadge difficulty={meta.difficulty} />
                <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{meta.duration} min</span>
                </span>
              </div>

              <span className="font-mono text-xs font-semibold text-ink-muted">
                Topic: {completedCount}/{totalSections} ({topicPct}%)
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-4xl">
              {meta.sectionTitle}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink-muted">
              {meta.sectionDescription}
            </p>

            {/* Learning Modes + Bookmark + Completion Toolbar */}
            <div className="mt-5 flex flex-col gap-3 border-t border-border-warm pt-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Section learning mode"
                className="grid w-full grid-cols-3 gap-1 rounded-xl border border-border-warm bg-canvas p-1 sm:inline-flex sm:w-auto sm:flex-wrap"
              >
                {visibleModes.map((opt, idx) => {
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
                  onClick={() => toggleBookmark(meta.sectionId)}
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

                {meta.completable && (
                  <button
                    type="button"
                    onClick={() =>
                      toggleSectionCompleted(meta.topicId, meta.sectionId, !isCompleted)
                    }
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
                )}
              </div>
            </div>
          </header>

          {/* Mobile & Tablet Expandable Topic Section Navigation */}
          <div className="sticky top-[3.75rem] z-20 mt-4 sm:top-[4.25rem] xl:hidden">
            <div className="overflow-hidden rounded-2xl border border-border-warm bg-surface/95 shadow-xs backdrop-blur-sm">
              <button
                ref={mobileToggleRef}
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-expanded={mobileNavOpen}
                aria-controls="mobile-topic-sections-nav"
                className="flex min-h-12 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <ListTree className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      On this topic · Section {meta.sectionNumber}/
                      {String(totalSections).padStart(2, "0")}
                    </span>
                    <span className="block truncate text-xs font-bold text-ink">
                      {meta.sectionTitle}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-md border border-border-warm bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                    {completedCount}/{totalSections}
                  </span>
                  {mobileNavOpen ? (
                    <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  )}
                </div>
              </button>

              {mobileNavOpen && (
                <nav
                  id="mobile-topic-sections-nav"
                  aria-label="Mobile topic sections"
                  className="max-h-[60dvh] overflow-y-auto border-t border-border-warm bg-surface px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
                >
                  <div className="mb-2 flex items-center justify-between gap-2 px-2 py-1 text-[11px] text-ink-muted">
                    <Link
                      href={meta.topicHref}
                      onClick={() => setMobileNavOpen(false)}
                      className="font-semibold text-brand-orange hover:underline"
                    >
                      Topic {meta.topicNumber} Overview
                    </Link>
                    <Link
                      href={`/technologies/${meta.technologySlug}`}
                      onClick={() => setMobileNavOpen(false)}
                      className="font-semibold text-ink-muted hover:text-ink"
                    >
                      {meta.technologyName} Path
                    </Link>
                  </div>

                  <ul className="space-y-1">
                    {meta.orderedSections.map((sec) => {
                      const active = sec.id === meta.sectionId;
                      const done = completedSet.has(sec.id);
                      const viewed = viewedSet.has(sec.id);
                      return (
                        <li key={sec.id}>
                          <Link
                            href={sec.href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setMobileNavOpen(false)}
                            className={cn(
                              "flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors",
                              active
                                ? "border-l-2 border-brand-orange bg-brand-orange-tint/70 font-bold text-ink"
                                : "text-ink-muted hover:bg-canvas hover:text-ink",
                            )}
                          >
                            <span className="flex min-w-0 flex-1 items-center gap-2">
                              <span className="font-mono text-[11px] font-bold">
                                {sec.sectionNumber}
                              </span>
                              <span className="truncate">{sec.title}</span>
                            </span>
                            {done ? (
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-accent-green"
                                aria-label="Completed"
                              />
                            ) : viewed ? (
                              <Eye
                                className="h-3.5 w-3.5 shrink-0 text-accent-blue"
                                aria-label="Viewed"
                              />
                            ) : (
                              <Circle
                                className="h-3 w-3 shrink-0 text-border-warm"
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              )}
            </div>
          </div>

          {/* Server-rendered MDX Section Content */}
          <div className="mt-5 min-w-0 max-w-full rounded-2xl border border-border-warm bg-surface p-3.5 shadow-2xs sm:p-8">
            {children}
          </div>

          {/* Explicit Section Completion Bar */}
          {meta.completable && (
            <section
              aria-label="Section completion"
              className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div>
                <p className="text-sm font-extrabold text-ink">
                  {isCompleted
                    ? `Section ${meta.sectionNumber} marked complete`
                    : `Finished Section ${meta.sectionNumber}?`}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Topic {meta.topicNumber} progress: {completedCount} of {totalSections} sections
                  completed ({topicPct}%).
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleSectionCompleted(meta.topicId, meta.sectionId, !isCompleted)}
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
                <span>{isCompleted ? "Completed" : "Mark Section Complete"}</span>
              </button>
            </section>
          )}

          {/* Previous / Next Section Navigation */}
          <nav
            aria-label="Section sequence navigation"
            className="mt-6 grid min-w-0 grid-cols-1 gap-3 border-t border-border-warm pt-6 sm:grid-cols-2"
          >
            {meta.previousSection ? (
              <Link
                href={meta.previousSection.href}
                className="flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border border-border-warm bg-surface p-4 transition-colors hover:border-brand-orange/50"
              >
                <ArrowLeft className="h-4.5 w-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-ink-muted uppercase">
                    Previous Section · {meta.previousSection.sectionNumber}
                  </span>
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
                    {meta.previousSection.title}
                  </span>
                </div>
              </Link>
            ) : (
              <Link
                href={meta.topicHref}
                className="flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border border-border-warm bg-surface p-4 transition-colors hover:border-brand-orange/50"
              >
                <ArrowLeft className="h-4.5 w-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-ink-muted uppercase">
                    Topic Overview
                  </span>
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
                    Topic {meta.topicNumber}: {meta.topicTitle}
                  </span>
                </div>
              </Link>
            )}

            {meta.nextSection ? (
              <Link
                href={meta.nextSection.href}
                className="flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4 text-right transition-colors hover:border-brand-orange/50"
              >
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-brand-orange uppercase">
                    Next Section · {meta.nextSection.sectionNumber}
                  </span>
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
                    {meta.nextSection.title}
                  </span>
                </div>
                <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
              </Link>
            ) : meta.nextTopic ? (
              <Link
                href={meta.nextTopic.href}
                className="flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-2xl border border-brand-orange/35 bg-brand-orange-tint/60 p-4 text-right transition-colors hover:border-brand-orange"
              >
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-brand-orange uppercase">
                    Next Topic · Topic {meta.nextTopic.topicNumber}
                  </span>
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
                    {meta.nextTopic.title}
                  </span>
                </div>
                <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={`/technologies/${meta.technologySlug}`}
                className="flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-2xl border border-brand-orange/35 bg-brand-orange-tint/60 p-4 text-right transition-colors hover:border-brand-orange"
              >
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-brand-orange uppercase">
                    Learning Path
                  </span>
                  <span className="block line-clamp-2 leading-snug text-sm font-bold text-ink">
                    Return to {meta.technologyName} Path
                  </span>
                </div>
                <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
              </Link>
            )}
          </nav>

          {/* Return links */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-muted">
            <Link
              href={meta.topicHref}
              className="inline-flex min-h-9 items-center gap-1.5 hover:text-brand-orange"
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Topic {meta.topicNumber} Overview</span>
            </Link>
            <Link
              href={`/technologies/${meta.technologySlug}`}
              className="inline-flex min-h-9 items-center gap-1.5 hover:text-brand-orange"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to {meta.technologyName} Learning Path</span>
            </Link>
          </div>
        </article>

        {/* Desktop Sticky Section Navigation Rail */}
        <aside
          className={cn(
            "hidden xl:block",
            navCollapsed ? "xl:col-span-1" : "xl:col-span-3",
          )}
        >
          <div className="sticky top-20 space-y-3">
            {navCollapsed ? (
              <button
                type="button"
                onClick={() => setNavCollapsed(false)}
                aria-expanded={false}
                aria-label="Expand section navigation"
                className="flex min-h-11 w-full flex-col items-center justify-center gap-1 rounded-2xl border border-border-warm bg-surface px-2 py-3 text-center text-ink transition-colors hover:border-brand-orange/50 hover:text-brand-orange"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span className="font-mono text-[11px] font-bold">
                  {completedCount}/{totalSections}
                </span>
                <span className="text-[10px] font-semibold text-ink-muted">Sections</span>
              </button>
            ) : (
              <nav
                aria-label="Topic sections navigation"
                className="rounded-2xl border border-border-warm bg-surface p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={meta.topicHref}
                    className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-ink-muted hover:text-brand-orange"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Topic {meta.topicNumber} Overview</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setNavCollapsed(true)}
                    aria-expanded={true}
                    aria-label="Collapse section navigation"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-warm bg-canvas text-ink-muted hover:border-brand-orange/45 hover:text-ink"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-2 border-t border-border-warm/80 pt-2.5">
                  <p className="font-mono text-[10px] font-bold tracking-wider text-brand-orange uppercase">
                    Topic {meta.topicNumber}
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold leading-snug text-ink">
                    {meta.topicTitle}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-ink-muted">
                  <span>Section progress</span>
                  <span className="font-mono font-bold text-ink">
                    {completedCount}/{totalSections} ({topicPct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-accent-green transition-all duration-300"
                    style={{ width: `${topicPct}%` }}
                  />
                </div>

                <ul className="mt-3 max-h-[calc(100dvh-21rem)] space-y-0.5 overflow-y-auto pr-1">
                  {meta.orderedSections.map((sec) => {
                    const active = sec.id === meta.sectionId;
                    const done = completedSet.has(sec.id);
                    const viewed = viewedSet.has(sec.id);
                    return (
                      <li key={sec.id}>
                        <Link
                          href={sec.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-9 items-center justify-between gap-2 rounded-lg border-l-2 px-2.5 py-1.5 text-xs transition-colors",
                            active
                              ? "border-brand-orange bg-brand-orange-tint/65 font-bold text-ink"
                              : "border-transparent text-ink-muted hover:bg-canvas hover:text-ink",
                          )}
                        >
                          <span className="flex min-w-0 flex-1 items-center gap-2">
                            <span
                              className={cn(
                                "font-mono text-[10px] font-bold",
                                active ? "text-brand-orange" : "text-ink-muted",
                              )}
                            >
                              {sec.sectionNumber}
                            </span>
                            <span className="truncate">{sec.title}</span>
                          </span>
                          {done ? (
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0 text-accent-green"
                              aria-label="Completed"
                            />
                          ) : viewed ? (
                            <Eye
                              className="h-3 w-3 shrink-0 text-accent-blue"
                              aria-label="Viewed"
                            />
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-3 border-t border-border-warm/80 pt-2.5">
                  <Link
                    href={`/technologies/${meta.technologySlug}`}
                    className="block text-xs font-semibold text-ink-muted hover:text-brand-orange"
                  >
                    &larr; {meta.technologyName} Learning Path
                  </Link>
                </div>
              </nav>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export function SectionExperienceClient({
  meta,
  children,
}: {
  meta: SectionPageMetaProps;
  children: ReactNode;
}) {
  return (
    <LearningModeProvider>
      <SectionInteractiveShell meta={meta}>{children}</SectionInteractiveShell>
    </LearningModeProvider>
  );
}
