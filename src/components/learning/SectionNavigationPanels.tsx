"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Eye,
  ListTree,
} from "lucide-react";
import { useSectionNavigation } from "@/components/learning/SectionNavigationContext";
import { cn } from "@/lib/utils";

export function MobileSectionNav() {
  const ctx = useSectionNavigation();
  const [open, setOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!ctx || ctx.sections.length === 0) {
    return null;
  }

  const currentIdx = Math.max(
    0,
    ctx.sections.findIndex((s) => s.id === ctx.activeSectionId),
  );
  const currentSection = ctx.sections[currentIdx] ?? ctx.sections[0]!;
  const total = ctx.sections.length;
  const completedCount = ctx.sections.filter((s) =>
    ctx.completedSectionIds.includes(s.id),
  ).length;
  const viewedCount = ctx.sections.filter((s) => ctx.viewedSectionIds.includes(s.id)).length;

  return (
    <div className="sticky top-[3.75rem] z-20 mb-4 sm:top-[4.25rem] xl:hidden">
      <div className="overflow-hidden rounded-2xl border border-border-warm bg-surface/95 shadow-xs backdrop-blur-sm">
        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-section-nav-panel"
          className="flex min-h-12 w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <ListTree className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                On this page · {String(currentSection.order).padStart(2, "0")}/
                {String(total).padStart(2, "0")}
              </span>
              <span className="block truncate text-xs font-bold text-ink">
                {currentSection.title}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-md border border-border-warm bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
              {completedCount}/{total}
            </span>
            {open ? (
              <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            )}
          </div>
        </button>

        {open && (
          <nav
            id="mobile-section-nav-panel"
            aria-label="Mobile section navigation"
            className="max-h-[60dvh] overflow-y-auto border-t border-border-warm bg-surface px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          >
            <div className="mb-2 flex items-center justify-between gap-2 px-2 py-1 text-[11px] text-ink-muted">
              <Link
                href={`/technologies/${ctx.technologySlug}`}
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 font-semibold text-brand-orange hover:underline"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                <span>{ctx.technologyName} Path</span>
              </Link>
              <span className="font-mono">
                {viewedCount}/{total} viewed · {completedCount}/{total} done
              </span>
            </div>

            <ul className="space-y-1">
              {ctx.sections.map((section) => {
                const isActive = section.id === currentSection.id;
                const isCompleted = ctx.completedSectionIds.includes(section.id);
                const isViewed = ctx.viewedSectionIds.includes(section.id);
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => {
                        ctx.navigateToSection(section.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors",
                        isActive
                          ? "border-l-2 border-brand-orange bg-brand-orange-tint/70 font-bold text-ink"
                          : "text-ink-muted hover:bg-canvas hover:text-ink",
                      )}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-ink-muted">
                          {String(section.order).padStart(2, "0")}
                        </span>
                        <span className="truncate">{section.title}</span>
                      </span>
                      {isCompleted ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-accent-green"
                          aria-label="Completed"
                        />
                      ) : isViewed ? (
                        <Eye className="h-3.5 w-3.5 shrink-0 text-accent-blue" aria-label="Viewed" />
                      ) : (
                        <Circle
                          className="h-3 w-3 shrink-0 text-border-warm"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}

export function DesktopSectionNav({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const ctx = useSectionNavigation();

  if (!ctx || ctx.sections.length === 0) {
    return null;
  }

  const total = ctx.sections.length;
  const completedCount = ctx.sections.filter((s) =>
    ctx.completedSectionIds.includes(s.id),
  ).length;
  const viewedCount = ctx.sections.filter((s) => ctx.viewedSectionIds.includes(s.id)).length;
  const progressPct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  if (collapsed) {
    return (
      <div className="sticky top-20">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={false}
          aria-label="Expand section navigation"
          className="flex min-h-11 w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-border-warm bg-surface px-2 py-3 text-center text-ink transition-colors hover:border-brand-orange/50 hover:text-brand-orange"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="font-mono text-[11px] font-bold">
            {completedCount}/{total}
          </span>
          <span className="text-[10px] font-semibold text-ink-muted">Sections</span>
        </button>
      </div>
    );
  }

  return (
    <div className="sticky top-20 space-y-3">
      {/* Topic Navigation Header */}
      <nav
        aria-label="Topic navigation"
        className="rounded-2xl border border-border-warm bg-surface p-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/technologies/${ctx.technologySlug}`}
            className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-ink-muted hover:text-brand-orange"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ctx.technologyName} Path</span>
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={true}
            aria-label="Collapse section navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-warm bg-canvas text-ink-muted transition-colors hover:border-brand-orange/45 hover:text-ink"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-2 border-t border-border-warm/80 pt-2.5">
          <p className="font-mono text-[10px] font-bold tracking-wider text-brand-orange uppercase">
            Topic {ctx.topicNumber}
          </p>
          <p className="mt-0.5 text-sm font-extrabold leading-snug text-ink">{ctx.topicTitle}</p>
        </div>

        {ctx.availableTopics.length > 1 && (
          <div className="mt-2.5 border-t border-border-warm/80 pt-2">
            <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Available Topics
            </p>
            <ul className="mt-1.5 space-y-1">
              {ctx.availableTopics.map((topic) => {
                const isCurrent = topic.id === ctx.lessonId;
                return (
                  <li key={topic.id}>
                    <Link
                      href={topic.href}
                      aria-current={isCurrent ? "page" : undefined}
                      className={cn(
                        "flex min-h-8 items-center gap-2 rounded-lg px-2 py-1 text-xs transition-colors",
                        isCurrent
                          ? "bg-brand-orange-tint font-bold text-brand-orange"
                          : "text-ink-muted hover:bg-canvas hover:text-ink",
                      )}
                    >
                      <span className="font-mono text-[10px] font-bold">
                        {topic.topicNumber}
                      </span>
                      <span className="truncate">{topic.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      {/* Section Navigation Panel */}
      <nav
        aria-label="Topic sections navigation"
        className="rounded-2xl border border-border-warm bg-surface p-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
            Sections
          </p>
          <span className="font-mono text-[11px] font-bold text-ink">
            {completedCount}/{total} done
          </span>
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-muted">
          <span>
            {viewedCount} / {total} viewed
          </span>
          <span className="font-mono">{progressPct}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
          <div
            className="h-full rounded-full bg-accent-green transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <ul className="mt-3 max-h-[calc(100dvh-22rem)] space-y-0.5 overflow-y-auto pr-1">
          {ctx.sections.map((section) => {
            const isActive = section.id === ctx.activeSectionId;
            const isCompleted = ctx.completedSectionIds.includes(section.id);
            const isViewed = ctx.viewedSectionIds.includes(section.id);

            return (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    ctx.navigateToSection(section.id);
                  }}
                  className={cn(
                    "group flex min-h-9 items-center justify-between gap-2 rounded-lg border-l-2 px-2.5 py-1.5 text-xs transition-colors",
                    isActive
                      ? "border-brand-orange bg-brand-orange-tint/65 font-bold text-ink"
                      : "border-transparent text-ink-muted hover:bg-canvas hover:text-ink",
                  )}
                >
                  <span className="flex min-w-0 flex-1 items-center gap-2">
                    <span
                      className={cn(
                        "font-mono text-[10px] font-bold",
                        isActive ? "text-brand-orange" : "text-ink-muted",
                      )}
                    >
                      {String(section.order).padStart(2, "0")}
                    </span>
                    <span className="truncate">{section.title}</span>
                  </span>

                  {isCompleted ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-accent-green"
                      aria-label="Completed"
                    />
                  ) : isViewed ? (
                    <Eye className="h-3 w-3 shrink-0 text-accent-blue" aria-label="Viewed" />
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
