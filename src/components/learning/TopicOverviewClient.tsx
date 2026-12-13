"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Eye,
  PlayCircle,
  Target,
} from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import type { Difficulty } from "@/types/content";

export interface TopicSectionSummary {
  id: string;
  slug: string;
  sectionNumber: string;
  order: number;
  title: string;
  description: string;
  duration: number;
  href: string;
}

export interface TopicNavItem {
  id: string;
  topicNumber: string;
  title: string;
  href: string;
  duration: number;
}

export interface TopicOverviewProps {
  topicId: string;
  topicNumber: string;
  title: string;
  description: string;
  technologySlug: string;
  technologyName: string;
  category: string;
  difficulty: Difficulty;
  duration: number;
  learningObjectives: string[];
  sections: TopicSectionSummary[];
  previousTopic: TopicNavItem | null;
  nextTopic: TopicNavItem | null;
}

export function TopicOverviewClient({ topic }: { topic: TopicOverviewProps }) {
  const { store } = useLearnerProgress();
  const progress = store.sectionProgress[topic.topicId];

  const validSectionIds = new Set(topic.sections.map((s) => s.id));
  const completedSet = new Set(
    (progress?.completedSectionIds ?? []).filter((id) => validSectionIds.has(id)),
  );
  const viewedSet = new Set(
    (progress?.viewedSectionIds ?? []).filter((id) => validSectionIds.has(id)),
  );

  const totalSections = topic.sections.length;
  const completedCount = completedSet.size;
  const pct = totalSections > 0 ? Math.round((completedCount / totalSections) * 100) : 0;

  // Continue Learning target: most recent active incomplete section, else first incomplete, else first
  const lastSectionId = progress?.lastSectionId;
  const lastActiveIncomplete =
    lastSectionId && validSectionIds.has(lastSectionId) && !completedSet.has(lastSectionId)
      ? topic.sections.find((s) => s.id === lastSectionId)
      : undefined;
  const firstIncomplete = topic.sections.find((s) => !completedSet.has(s.id));
  const continueSection = lastActiveIncomplete ?? firstIncomplete ?? topic.sections[0];

  const continueLabel =
    completedCount === totalSections && totalSections > 0
      ? "Review from Section 01"
      : viewedSet.size > 0 || completedCount > 0
        ? `Continue: Section ${continueSection?.sectionNumber ?? "01"}`
        : `Start with Section ${continueSection?.sectionNumber ?? "01"}`;

  return (
    <div className="mx-auto max-w-5xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
        <Link href="/technologies" className="hover:text-brand-orange">
          Technologies
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <Link href={`/technologies/${topic.technologySlug}`} className="hover:text-brand-orange">
          {topic.technologyName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-ink">Topic {topic.topicNumber}</span>
      </nav>

      {/* Topic Header */}
      <header className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-brand-orange/30 bg-brand-orange-tint px-2.5 py-1 font-mono text-xs font-bold text-brand-orange">
              Topic {topic.topicNumber}
            </span>
            <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-bold text-ink">
              {topic.technologyName}
            </span>
            <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-medium text-ink-muted">
              {topic.category}
            </span>
            <DifficultyBadge difficulty={topic.difficulty} />
            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{topic.duration} min</span>
            </span>
          </div>

          <span className="font-mono text-xs font-bold text-ink">
            {completedCount} / {totalSections} sections ({pct}%)
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-4xl">
          {topic.title}
        </h1>
        <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-ink-muted">
          {topic.description}
        </p>

        {/* Progress Bar */}
        <div className="mt-5 rounded-xl border border-border-warm bg-canvas p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-ink">
              Topic Progress: {completedCount} of {totalSections}{" "}
              {totalSections === 1 ? "section" : "sections"} completed
            </span>
            <span className="font-mono font-semibold text-ink-muted">{pct}%</span>
          </div>
          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Topic ${topic.topicNumber} completion`}
          >
            <div
              className="h-full rounded-full bg-accent-green transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Primary Continue Learning + Back to Path */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {continueSection && (
            <Link
              href={continueSection.href}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-orange-hover sm:w-auto"
            >
              <PlayCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{continueLabel}</span>
            </Link>
          )}
          <Link
            href={`/technologies/${topic.technologySlug}`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-4 py-2.5 text-xs font-bold text-ink transition-colors hover:border-brand-orange/45 hover:text-brand-orange sm:w-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Back to {topic.technologyName} Path</span>
          </Link>
        </div>
      </header>

      {/* Learning Objectives */}
      {topic.learningObjectives.length > 0 && (
        <section
          aria-labelledby="learning-objectives-heading"
          className="mt-6 rounded-2xl border border-border-warm bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <Target className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
            <h2 id="learning-objectives-heading">What You Will Learn</h2>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink">
            {topic.learningObjectives.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Ordered Section List */}
      <section aria-labelledby="topic-sections-heading" className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="topic-sections-heading" className="text-lg font-extrabold text-ink sm:text-xl">
            Sections in Topic {topic.topicNumber}
          </h2>
          <span className="font-mono text-xs text-ink-muted">
            {totalSections} {totalSections === 1 ? "section" : "sections"}
          </span>
        </div>

        <ol className="mt-3 divide-y divide-border-warm overflow-hidden rounded-2xl border border-border-warm bg-surface">
          {topic.sections.map((section) => {
            const isCompleted = completedSet.has(section.id);
            const isViewed = viewedSet.has(section.id);

            return (
              <li key={section.id}>
                <Link
                  href={section.href}
                  className="group flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-canvas/70 sm:flex-row sm:items-center sm:px-5 sm:py-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-orange">
                        Section {section.sectionNumber}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{section.duration} min</span>
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-accent-green/30 bg-accent-green-soft px-2 py-0.5 text-[11px] font-bold text-accent-green">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Completed</span>
                        </span>
                      ) : isViewed ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-accent-blue/25 bg-accent-blue-soft px-2 py-0.5 text-[11px] font-semibold text-accent-blue">
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Viewed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                          <Circle className="h-3 w-3" aria-hidden="true" />
                          <span>Not started</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1 text-base font-extrabold text-ink group-hover:text-brand-orange">
                      {section.title}
                    </h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">
                      {section.description}
                    </p>
                  </div>

                  <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 self-start rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-bold text-ink transition-colors group-hover:border-brand-orange group-hover:text-brand-orange sm:self-center">
                    <span>{isCompleted ? "Review" : "Open section"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Previous / Next Topic Navigation */}
      <nav
        aria-label="Topic sequence navigation"
        className="mt-8 grid min-w-0 grid-cols-1 gap-3 border-t border-border-warm pt-6 sm:grid-cols-2"
      >
        {topic.previousTopic ? (
          <Link
            href={topic.previousTopic.href}
            className="flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border border-border-warm bg-surface p-4 transition-colors hover:border-brand-orange/50"
          >
            <ArrowLeft className="h-4.5 w-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold text-ink-muted uppercase">
                Previous Topic · Topic {topic.previousTopic.topicNumber}
              </span>
              <span className="block truncate text-sm font-bold text-ink">
                {topic.previousTopic.title}
              </span>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {topic.nextTopic ? (
          <Link
            href={topic.nextTopic.href}
            className="flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4 text-right transition-colors hover:border-brand-orange/50"
          >
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold text-brand-orange uppercase">
                Next Topic · Topic {topic.nextTopic.topicNumber}
              </span>
              <span className="block truncate text-sm font-bold text-ink">
                {topic.nextTopic.title}
              </span>
            </div>
            <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href={`/technologies/${topic.technologySlug}`}
            className="flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-2xl border border-brand-orange/35 bg-brand-orange-tint/60 p-4 text-right transition-colors hover:border-brand-orange"
          >
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold text-brand-orange uppercase">
                Learning Path
              </span>
              <span className="block truncate text-sm font-bold text-ink">
                All {topic.technologyName} Topics
              </span>
            </div>
            <ArrowRight className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
