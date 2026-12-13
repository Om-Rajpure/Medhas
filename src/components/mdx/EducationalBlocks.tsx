"use client";

import { useState, type ReactNode } from "react";
import {
  AlertOctagon,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Info,
  Lightbulb,
  Play,
  Sparkles,
  Wrench,
} from "lucide-react";
import { useLearningMode } from "@/components/mdx/LearningModeContext";
import { toSafeYouTubeEmbedUrl } from "@/lib/security/url";
import { cn } from "@/lib/utils";
import type { LearningMode } from "@/lib/storage/types";

export function ModeSection({
  mode: targetMode,
  children,
}: {
  mode: LearningMode;
  children: ReactNode;
}) {
  const { mode } = useLearningMode();
  const isActive = mode === targetMode;
  return (
    <div
      data-mode-section={targetMode}
      aria-hidden={!isActive}
      className={isActive ? "min-w-0 max-w-full space-y-4" : "hidden"}
    >
      {children}
    </div>
  );
}

export function DefinitionPanel({
  title = "Core Definition",
  tone = "blue",
  children,
}: {
  title?: string;
  tone?: "blue" | "orange";
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "my-5 rounded-2xl border p-4 sm:p-5",
        tone === "orange"
          ? "border-brand-orange/25 bg-brand-orange-tint/60"
          : "border-accent-blue/25 bg-accent-blue-soft/65",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 text-sm font-bold",
          tone === "orange" ? "text-brand-orange" : "text-accent-blue",
        )}
      >
        <BookOpen className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <div className="mt-2.5 text-sm leading-relaxed text-ink sm:text-[15px]">{children}</div>
    </section>
  );
}

export function ExamTip({
  title = "Remember for Exams & Interviews",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={title}
      className="my-5 rounded-2xl border border-accent-amber/40 bg-accent-amber-soft/75 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-ink">
        <Lightbulb className="h-4.5 w-4.5 shrink-0 text-accent-amber" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <div className="mt-2 text-sm leading-relaxed text-ink sm:text-[15px]">{children}</div>
    </aside>
  );
}

export function RealWorldExample({
  title = "Real-World Analogy",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="my-5 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-brand-orange">
        <Sparkles className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <div className="mt-2.5 text-sm leading-relaxed text-ink sm:text-[15px]">{children}</div>
    </section>
  );
}

export function CommonMistake({
  title = "Common Mistake to Avoid",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={title}
      className="my-5 rounded-2xl border border-accent-red/30 bg-accent-red-soft/70 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-accent-red">
        <AlertOctagon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <div className="mt-2 text-sm leading-relaxed text-ink sm:text-[15px]">{children}</div>
    </aside>
  );
}

export function TechnicalNote({
  title = "Technical Note",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={title}
      className="my-5 rounded-2xl border border-border-warm bg-surface-subtle p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-ink">
        <Info className="h-4.5 w-4.5 shrink-0 text-accent-blue" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <div className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-[15px]">{children}</div>
    </aside>
  );
}

export function ComparisonGrid({
  headers,
  rows,
  caption,
}: {
  headers: string[] | string;
  rows: string[][] | string;
  caption?: string;
}) {
  let parsedHeaders: string[] = [];
  let parsedRows: string[][] = [];

  try {
    parsedHeaders = typeof headers === "string" ? (JSON.parse(headers) as string[]) : headers;
    parsedRows = typeof rows === "string" ? (JSON.parse(rows) as string[][]) : rows;
  } catch {
    return null;
  }

  return (
    <div className="my-5 min-w-0 max-w-full overflow-hidden rounded-2xl border border-border-warm bg-surface">
      {caption && (
        <div className="border-b border-border-warm bg-canvas px-4 py-2.5 text-xs font-bold tracking-wide text-ink-muted uppercase">
          {caption}
        </div>
      )}
      <div className="min-w-0 max-w-full overflow-x-auto">
        <table className="w-full min-w-[440px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border-warm bg-surface-subtle">
              {parsedHeaders.map((header) => (
                <th key={header} className="px-4 py-3 font-bold text-ink">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm/80">
            {parsedRows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-canvas/70">
                {row.map((cell, cellIdx) => (
                  <td
                    key={cellIdx}
                    className={cn(
                      "px-4 py-3 align-top leading-relaxed",
                      cellIdx === 0 ? "font-semibold text-ink" : "text-ink-muted",
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PracticeChallenge({
  title = "Practice Challenge",
  prompt,
  hint,
  solution,
}: {
  title?: string;
  prompt: string;
  hint?: string;
  solution: string;
}) {
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  return (
    <section
      aria-label={title}
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-ink">
        <Wrench className="h-4.5 w-4.5 shrink-0 text-brand-orange" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <p className="mt-2.5 text-sm leading-relaxed text-ink sm:text-[15px]">{prompt}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {hint && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            aria-expanded={showHint}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand-orange/50"
          >
            <span>{showHint ? "Hide hint" : "Show hint"}</span>
            {showHint ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          aria-expanded={showSolution}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
        >
          <span>{showSolution ? "Hide solution" : "Reveal solution"}</span>
          {showSolution ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {hint && showHint && (
        <div className="mt-3 rounded-xl border border-accent-amber/30 bg-accent-amber-soft/60 p-3 text-sm text-ink">
          <span className="font-bold">Hint: </span>
          {hint}
        </div>
      )}

      {showSolution && (
        <div className="mt-3 rounded-xl border border-accent-green/30 bg-accent-green-soft/60 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-ink sm:text-sm">
          {solution}
        </div>
      )}
    </section>
  );
}

export function VideoEmbed({ url, title }: { url: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  const embedUrl = toSafeYouTubeEmbedUrl(url);

  if (!embedUrl) {
    return null;
  }

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-border-warm bg-surface">
      <div className="flex items-center justify-between border-b border-border-warm bg-canvas px-4 py-2.5 text-xs font-semibold text-ink-muted">
        <span>Companion Video · Privacy-Enhanced Embed</span>
      </div>
      <div className="relative aspect-video w-full bg-[#1E1D1B]">
        {loaded ? (
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white">
            <p className="max-w-md text-sm font-semibold text-white/90">{title}</p>
            <p className="mt-1 text-xs text-white/65">
              External YouTube content loads only when you choose to play.
            </p>
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-orange-hover"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Load video player</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
