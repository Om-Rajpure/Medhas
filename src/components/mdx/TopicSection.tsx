"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { useSectionNavigation } from "@/components/learning/SectionNavigationContext";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import { cn } from "@/lib/utils";

export function TopicSection({
  id,
  children,
}: {
  id: string;
  children?: ReactNode;
}) {
  const ctx = useSectionNavigation();
  const { store, markCompleted } = useLearnerProgress();

  const sections = ctx?.sections ?? [];
  const index = sections.findIndex((s) => s.id === id);
  const section = index >= 0 ? sections[index] : undefined;

  const prevSection = index > 0 ? sections[index - 1] : undefined;
  const nextSection = index >= 0 && index < sections.length - 1 ? sections[index + 1] : undefined;
  const total = sections.length;

  const isCompleted = ctx ? ctx.completedSectionIds.includes(id) : false;
  const isTopicCompleted = ctx ? Boolean(store.completedLessons[ctx.lessonId]) : false;

  const orderLabel = section ? String(section.order).padStart(2, "0") : "--";
  const titleText = section?.title ?? id;

  return (
    <section
      id={id}
      data-topic-section-id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-36 border-b border-border-warm/80 py-7 first:pt-2 last:border-b-0 xl:scroll-mt-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold tracking-wider text-brand-orange uppercase">
          Section {orderLabel}
          {total > 0 ? ` of ${String(total).padStart(2, "0")}` : ""}
        </span>

        {ctx && section?.completable !== false && (
          <button
            type="button"
            aria-pressed={isCompleted}
            onClick={() => ctx.toggleSectionCompleted(id)}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
              isCompleted
                ? "border-accent-green bg-accent-green-soft text-accent-green"
                : "border-border-warm bg-canvas text-ink-muted hover:border-accent-green/50 hover:text-ink",
            )}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Circle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isCompleted ? "Section Completed" : "Mark Section Complete"}</span>
          </button>
        )}
      </div>

      <h2
        id={`${id}-heading`}
        className="mt-2 text-xl font-extrabold tracking-tight text-ink sm:text-2xl"
      >
        {orderLabel}. {titleText}
      </h2>

      {section?.shortDescription && (
        <p className="mt-1.5 text-sm text-ink-muted">{section.shortDescription}</p>
      )}

      <div className="mt-3 text-[15px] leading-relaxed text-ink sm:text-base">{children}</div>

      {/* Section-Level Previous / Next Controls */}
      {ctx && total > 0 && (
        <div
          aria-label={`Section ${orderLabel} navigation`}
          className="mt-5 flex flex-col gap-2 rounded-xl border border-border-warm/90 bg-canvas/80 px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
        >
          {prevSection ? (
            <button
              type="button"
              onClick={() => ctx.navigateToSection(prevSection.id)}
              className="inline-flex min-h-11 min-w-0 max-w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-ink hover:bg-surface hover:text-brand-orange"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                Prev: {String(prevSection.order).padStart(2, "0")}. {prevSection.title}
              </span>
            </button>
          ) : (
            <span className="px-2 text-xs text-ink-muted">Start of Topic {ctx.topicNumber}</span>
          )}

          {nextSection ? (
            <button
              type="button"
              onClick={() => ctx.navigateToSection(nextSection.id)}
              className="inline-flex min-h-11 min-w-0 max-w-full items-center justify-between gap-1.5 rounded-lg bg-surface px-3 py-1.5 text-right text-xs font-bold text-brand-orange ring-1 ring-border-warm transition-colors hover:border-brand-orange hover:bg-brand-orange-tint/40 sm:justify-end"
            >
              <span className="truncate">
                Next: {String(nextSection.order).padStart(2, "0")}. {nextSection.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => markCompleted(ctx.lessonId, !isTopicCompleted)}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors",
                isTopicCompleted
                  ? "bg-accent-green text-white"
                  : "bg-brand-orange text-white hover:bg-brand-orange-hover",
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isTopicCompleted
                  ? `Topic ${ctx.topicNumber} Completed`
                  : `Finish & Complete Topic ${ctx.topicNumber}`}
              </span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
